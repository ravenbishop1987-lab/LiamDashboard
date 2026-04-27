function PlayIcon() {
  return (
    <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
      <svg className="w-3 h-3 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M8 5v14l11-7z" />
      </svg>
    </div>
  );
}

function HomepagePreview() {
  return (
    <div className="h-[108px] bg-[#1a1f3a] rounded-lg overflow-hidden flex flex-col items-center justify-center gap-1.5 p-3 text-center">
      <p className="text-white text-[10px] font-bold leading-tight">
        Transform Your<br />Business Today
      </p>
      <div className="w-20 h-11 bg-[#0d1028] rounded flex items-center justify-center">
        <PlayIcon />
      </div>
      <div className="bg-blue-500 text-white text-[8px] font-bold rounded px-3 py-1">
        Get Free Tool Now
      </div>
    </div>
  );
}

function BridgePreview() {
  return (
    <div className="h-[108px] bg-white rounded-lg overflow-hidden flex flex-col items-center justify-center gap-1.5 p-3 text-center">
      <p className="text-gray-800 text-[10px] font-bold leading-tight">Here's Your Free Tool!</p>
      <svg className="w-7 h-7 text-green-500" fill="currentColor" viewBox="0 0 24 24">
        <path d="M20 12v10H4V12M22 7H2v5h20V7zM12 22V7M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" />
      </svg>
      <div className="bg-green-500 text-white text-[8px] font-bold rounded px-3 py-1">
        Access The Tool
      </div>
    </div>
  );
}

function SalesPreview() {
  return (
    <div className="h-[108px] bg-[#2d1b4e] rounded-lg overflow-hidden flex flex-col items-center justify-center gap-1.5 p-3 text-center">
      <p className="text-white text-[10px] font-bold leading-tight">
        The Complete Solution<br />you've been looking for.
      </p>
      <div className="w-20 h-11 bg-[#1a0f30] rounded flex items-center justify-center">
        <PlayIcon />
      </div>
      <div className="bg-purple-600 text-white text-[8px] font-bold rounded px-3 py-1">
        Get Instant Access
      </div>
    </div>
  );
}

function OrderPreview() {
  return (
    <div className="h-[108px] bg-white rounded-lg overflow-hidden flex flex-col items-center justify-center gap-1.5 p-3 text-center">
      <p className="text-gray-800 text-[10px] font-bold">Complete Your Order</p>
      <div className="w-full border border-gray-200 rounded p-1.5 flex items-center gap-1">
        <svg className="w-3 h-3 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
        <div className="h-1.5 bg-gray-100 rounded flex-1" />
      </div>
      <div className="bg-amber-500 text-white text-[8px] font-bold rounded px-3 py-1">
        Place My Order
      </div>
    </div>
  );
}

function ThankYouPreview() {
  return (
    <div className="h-[108px] bg-[#f0f9ff] rounded-lg overflow-hidden flex flex-col items-center justify-center gap-1 p-3 text-center">
      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <p className="text-gray-800 text-[10px] font-bold">Thank You!</p>
      <p className="text-gray-500 text-[8px] leading-tight">Your order has been confirmed.</p>
      <div className="bg-blue-500 text-white text-[8px] font-bold rounded px-2 py-1">
        Access Your Product
      </div>
    </div>
  );
}

const PREVIEW_MAP = {
  homepage: HomepagePreview,
  bridge: BridgePreview,
  sales: SalesPreview,
  order: OrderPreview,
  thankyou: ThankYouPreview,
};

export default function StepPreview({ type }) {
  const Preview = PREVIEW_MAP[type] || HomepagePreview;
  return <Preview />;
}
