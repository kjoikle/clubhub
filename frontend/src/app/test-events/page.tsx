import Link from "next/link";
import { Calendar } from "lucide-react";

export default function TestEventsPage() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        <Calendar className="mx-auto h-16 w-16 text-gray-900 mb-6" />
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Test Events Page
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Choose a club to view and manage events:
        </p>
        <div className="space-y-4">
          <div className="flex gap-4 justify-center">
            <Link
              href="/clubs/1/events"
              className="inline-block px-8 py-4 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors duration-200 shadow-sm"
            >
              TestClub Events
            </Link>
            <Link
              href="/clubs/2/events"
              className="inline-block px-8 py-4 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors duration-200 shadow-sm"
            >
              TEST CLUB 2 Events
            </Link>
          </div>
          <p className="text-sm text-gray-500">
            Club IDs: <code className="bg-gray-100 px-2 py-1 rounded">1</code> and <code className="bg-gray-100 px-2 py-1 rounded">2</code>
          </p>
        </div>
        
        <div className="mt-12 p-6 bg-gray-50 rounded-lg text-left">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            What to test:
          </h2>
          <ul className="space-y-2 text-gray-700">
            <li>✓ View upcoming and past events tabs</li>
            <li>✓ Create new events using the &quot;Create Event&quot; button</li>
            <li>✓ Check event cards display correctly</li>
            <li>✓ Test responsive design (resize your browser)</li>
            <li>✓ Verify black and white theme consistency</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
