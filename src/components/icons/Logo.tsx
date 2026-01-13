import { Bike } from 'lucide-react';
import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <div className="flex items-center justify-center bg-primary rounded-full p-2" style={{ width: props.width, height: props.height }}>
       <Bike className="text-primary-foreground" style={{ width: '60%', height: '60%' }} />
    </div>
  );
}
