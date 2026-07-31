import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createServerClient } from '@supabase/ssr';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      items,
      total,
      shipping_address,
      user_id
    } = body;

    // 1. Verify Razorpay Signature (HMAC-SHA256)
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    const generatedSignature = crypto
      .createHmac('sha256', secret)
      .update(razorpay_order_id + '|' + razorpay_payment_id)
      .digest('hex');

    if (generatedSignature !== razorpay_signature) {
      return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 });
    }

    // 2. Use SERVICE ROLE key to bypass RLS
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { cookies: { getAll: () => [], setAll: () => {} } }
    );

    // 3. Insert order into DB with all payment details
    const { data: newOrder, error } = await supabase
      .from('orders')
      .insert({
        user_id: user_id || null,
        items: items,
        total: total,
        status: 'processing',
        shipping_address: shipping_address,
        payment_id: razorpay_payment_id,
        razorpay_order_id: razorpay_order_id,
      })
      .select('id')
      .single();

    if (error) {
      console.error('DB Insert Error:', error);
      return NextResponse.json({ error: 'Failed to save order to database', details: error.message }, { status: 500 });
    }

    // 4. Decrement Stock in DB for each purchased item
    if (Array.isArray(items)) {
      for (const item of items) {
        if (item.id && item.quantity) {
          // Fetch current stock
          const { data: prod } = await supabase
            .from('products')
            .select('stock')
            .eq('id', item.id)
            .single();

          if (prod && typeof prod.stock === 'number') {
            const newStock = Math.max(0, prod.stock - item.quantity);
            await supabase
              .from('products')
              .update({ stock: newStock })
              .eq('id', item.id);
          }
        }
      }
    }

    // 5. Return success and order ID
    return NextResponse.json({ success: true, orderId: newOrder.id }, { status: 200 });

  } catch (error: any) {
    console.error('Error verifying payment:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
