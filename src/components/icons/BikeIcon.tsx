export function BikeIcon({ color = '#29ABE2' }: { color?: string }) {
    return (
        <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
            border: `2px solid ${color}`
        }}>
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke={color}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <circle cx="5.5" cy="17.5" r="3.5" />
                <circle cx="18.5" cy="17.5" r="3.5" />
                <path d="M15 17.5h-5.5" />
                <path d="m11.5 14-2.5-4.5-2.5 4.5" />
                <path d="M15 14h-2.5" />
                <path d="m11.5 17.5-2.5-9 5 4-2.5 5" />
            </svg>
        </div>
    );
}
