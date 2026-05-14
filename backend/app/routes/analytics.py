from app.utils.supabase_client import get_supabase_client
from flask import Blueprint, jsonify, request
from app.utils.auth_helpers import require_auth_and_membership
from app.utils.analytics_processor import process_club_analytics
from app.utils.year_helpers import get_current_academic_year, year_string_to_bounds

analytics_bp = Blueprint('analytics', __name__, url_prefix='/api/clubs/<int:club_id>')

@analytics_bp.route('/analytics', methods=["GET"])
def get_club_analytics(club_id):
    """
    Get complete analytics for a club

    Returns analytics data including:
    - Key metrics (average attendance, engagement, budget)
    - Attendance over time
    - Engagement trends
    - Event type breakdowns
    - Location analysis
    - Time of day analysis
    - Cost efficiency
    """
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()

    # get the display choice from query parameters
    display_choice = request.args.get('displayChoice', 'current-year')

    if display_choice not in ['cumulative', 'current-year']:
        return jsonify({
            'success': False,
            'error': 'Invalid displayChoice parameter'
        }), 400

    try:
    
        if display_choice == 'current-year':
            current_year_str = get_current_academic_year()
            start_iso, end_iso = year_string_to_bounds(current_year_str)

            # Fetch events within the current academic year
            response = supabase.table('events')\
                .select('*')\
                .eq('club_id', club_id)\
                .gte('timestamp', start_iso)\
                .lte('timestamp', end_iso)\
                .eq('is_survey_completed', True)\
                .order('timestamp', desc=False)\
                .execute()
        else:

            # Fetch all events that have had survey completed for this club from Supabase
            response = supabase.table('events')\
                .select('*')\
                .eq('club_id', club_id)\
                .eq('is_survey_completed', True)\
                .order('timestamp', desc=False)\
                .execute()

        if not response.data:
            # No events found - return empty analytics
            return jsonify({
                'success': True,
                'data': _get_empty_analytics()
            }), 200

        # Convert Supabase response to list of objects with proper attribute access
        # Supabase returns dicts, so we need to convert to objects for the processor
        events = [Event(event_dict) for event_dict in response.data]

        # Process events into analytics
        analytics = process_club_analytics(events)

        return jsonify({
            'success': True,
            'data': analytics
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


class Event:
    """
    Simple wrapper class to convert Supabase dict to object with attribute access
    This allows the analytics processor to access fields like event.timestamp
    """
    def __init__(self, data):
        self.id = data.get('id')
        self.club_id = data.get('club_id')
        self.name = data.get('name', data.get('title', ''))  # Handle both 'name' and 'title'
        self.event_type = data.get('tags', [])
        self.timestamp = data.get('timestamp')
        self.location = data.get('location', 'Unknown')
        self.attendance = data.get('attendance', 0)
        self.engagement = data.get('engagement', 0)
        self.budget = data.get('budget', 0)


def _get_empty_analytics():
    """Return empty analytics structure when no events exist"""
    months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
              'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

    return {
        'metrics': {
            'averageAttendance': 0,
            'averageEngagementScore': 0,
            'totalBudget': 0,
            'eventsThisMonth': 0,
            'attendanceTrend': 0,
            'engagementTrend': 0,
            'budgetTrend': 0,
            'eventsTrend': 0,
        },
        'attendanceOverTime': [{'month': m, 'attendance': 0} for m in months],
        'engagementOverTime': [{'month': m, 'engagement': 0, 'attendance': 0} for m in months],
        'eventFrequency': [{'month': m, 'events': 0} for m in months],
        'attendanceByEventType': [],
        'engagementByEventType': [],
        'eventTypeDistribution': [],
        'costEfficiency': [],
        'attendanceByLocation': [],
        'attendanceByTimeOfDay': [],
        'budgetAllocation': [{'category': 'Events', 'amount': 0}],
    }
