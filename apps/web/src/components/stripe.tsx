export type StripeVariant = 'scarf' | 'scarf-bold' | 'bands';

// the club stripe along the top of every page
export function Stripe({ variant = 'scarf-bold' }: { variant?: StripeVariant }) {
    return <div aria-hidden className={`stripe-${variant}`} />;
}
