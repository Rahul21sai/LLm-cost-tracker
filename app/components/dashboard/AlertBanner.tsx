"use client";

interface AlertBannerProps {
  spend: number;
  threshold: number;
  onDismiss: () => void;
}

export default function AlertBanner({ spend, threshold, onDismiss }: AlertBannerProps) {
  const pct = ((spend / threshold) * 100).toFixed(0);

  return (
    <div className="mb-6 p-4 border border-red-200 bg-red-50 text-red-800 rounded-xl flex items-start gap-3 text-[14px]">
      <svg
        className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5"
        fill="currentColor"
        viewBox="0 0 20 20"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
          clipRule="evenodd"
        />
      </svg>
      <div className="flex-1">
        <strong>Budget Alert:</strong> Spend of{" "}
        <strong>${spend.toFixed(4)}</strong> is at <strong>{pct}%</strong> of your $
        {threshold.toFixed(2)} threshold.
      </div>
      <button
        onClick={onDismiss}
        aria-label="Dismiss alert"
        className="flex-shrink-0 text-red-400 hover:text-red-600 transition-colors"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </div>
  );
}

// Made with Bob
