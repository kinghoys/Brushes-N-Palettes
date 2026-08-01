import { redirect } from 'next/navigation';

interface RedirectProps {
  searchParams: {
    artwork?: string;
    [key: string]: string | string[] | undefined;
  };
}

export default function VisualizeRedirect({ searchParams }: RedirectProps) {
  const artwork = searchParams?.artwork;
  if (artwork) {
    redirect(`/visualize-art?artwork=${artwork}`);
  } else {
    redirect('/visualize-art');
  }
}
