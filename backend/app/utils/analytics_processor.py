"""
Analytics Data Processor

This module processes raw event data and returns analytics in the format
expected by the frontend (matching analytics.ts types).

Usage in your Flask route:
    from analytics_processor import process_club_analytics

    @app.route('/api/clubs/<club_id>/analytics', methods=['GET'])
    def get_club_analytics(club_id):
        # Fetch events from database
        events = Event.query.filter_by(club_id=club_id).all()

        # Process analytics
        analytics = process_club_analytics(events)

        return jsonify({
            'success': True,
            'data': analytics
        })
"""

from datetime import datetime
from typing import List, Dict, Any
from collections import defaultdict
from calendar import month_abbr

# Event type constants (must match frontend)
EVENT_TYPES = ["Meeting", "Social", "Workshop", "Fundraiser", "Other"]

# Time slot mappings (hour -> time slot name)
TIME_SLOTS = {
    "Morning (8-11am)": (8, 11),
    "Lunch (11am-2pm)": (11, 14),
    "Afternoon (2-5pm)": (14, 17),
    "Evening (5-8pm)": (17, 20),
    "Night (8-11pm)": (20, 23),
}


def get_time_slot(hour: int) -> str:
    """Map hour (0-23) to time slot name"""
    for slot_name, (start, end) in TIME_SLOTS.items():
        if start <= hour < end:
            return slot_name
    return "Evening (5-8pm)"  # default


def process_club_analytics(events: List[Any]) -> Dict[str, Any]:
    """
    Process raw event data and return complete analytics.

    Args:
        events: List of Event objects from database
                Expected fields:
                - timestamp (timestampz): Event date and time
                - event_type (string): Comma-separated event type tags (e.g., "Social,Meeting")
                - location (string): Event location
                - attendance (int): Attendance count
                - engagement (int): 1-100 engagement rating
                - budget (decimal): Budget spent on event

    Returns:
        Dictionary matching ClubAnalytics interface from analytics.ts
    """

    # Convert events to dictionaries for easier processing
    event_data = []
    for event in events:
        # Parse timestampz field to extract date and time
        # Handle both datetime objects and ISO strings
        if isinstance(event.timestamp, datetime):
            event_datetime = event.timestamp
        elif isinstance(event.timestamp, str):
            event_datetime = datetime.fromisoformat(event.timestamp.replace('Z', '+00:00'))
        else:
            # Fallback: try to convert to datetime
            event_datetime = datetime.fromisoformat(str(event.timestamp))

        # Get primary event type (first in comma-separated string, or default to "Other")
        # event_type is a comma-separated string like "Social,Meeting"
        event_type_str = event.event_type if event.event_type else ""
        event_types = [t.strip() for t in event_type_str.split(',')] if event_type_str else []
        primary_event_type = event_types[0] if event_types else "Other"

        # Ensure event type is valid
        if primary_event_type not in EVENT_TYPES:
            primary_event_type = "Other"

        event_data.append({
            'id': event.id,
            'event_type': primary_event_type,
            'event_types': event_types,  # Keep all types for future use
            'date': event_datetime,
            'time': event_datetime,
            'month': event_datetime.month,
            'month_name': month_abbr[event_datetime.month],
            'hour': event_datetime.hour,
            'location': event.location or "Unknown",
            'attendance': event.attendance or 0,
            'engagement': event.engagement or 0,
            'budget_spent': event.budget or 0,  # Use 'budget' field
        })

    return {
        'metrics': _calculate_key_metrics(event_data),
        'attendanceOverTime': _calculate_attendance_over_time(event_data),
        'engagementOverTime': _calculate_engagement_over_time(event_data),
        'eventFrequency': _calculate_event_frequency(event_data),
        'attendanceByEventType': _calculate_attendance_by_event_type(event_data),
        'engagementByEventType': _calculate_engagement_by_event_type(event_data),
        'eventTypeDistribution': _calculate_event_type_distribution(event_data),
        'costEfficiency': _calculate_cost_efficiency(event_data),
        'attendanceByLocation': _calculate_attendance_by_location(event_data),
        'attendanceByTimeOfDay': _calculate_attendance_by_time_of_day(event_data),
        'budgetAllocation': _calculate_budget_allocation(event_data),
    }


def _calculate_key_metrics(events: List[Dict]) -> Dict[str, Any]:
    """Calculate summary metrics"""
    if not events:
        return {
            'averageAttendance': 0,
            'averageEngagementScore': 0,
            'totalBudget': 0,
            'eventsThisMonth': 0,
            'attendanceTrend': 0,
            'engagementTrend': 0,
            'budgetTrend': 0,
            'eventsTrend': 0,
        }

    # Calculate current period metrics
    total_attendance = sum(e['attendance'] for e in events)
    total_engagement = sum(e['engagement'] for e in events)
    total_budget = sum(e['budget_spent'] for e in events)

    current_month = datetime.now().month
    events_this_month = len([e for e in events if e['month'] == current_month])

    # Calculate trends (compare last month vs previous month)
    # This is simplified - you might want more sophisticated trend calculation
    last_month = current_month - 1 if current_month > 1 else 12
    prev_month = last_month - 1 if last_month > 1 else 12

    last_month_events = [e for e in events if e['month'] == last_month]
    prev_month_events = [e for e in events if e['month'] == prev_month]

    def calculate_trend(current: List[Dict], previous: List[Dict], key: str) -> float:
        if not previous:
            return 0.0
        curr_avg = sum(e[key] for e in current) / len(current) if current else 0
        prev_avg = sum(e[key] for e in previous) / len(previous) if previous else 0
        if prev_avg == 0:
            return 0.0
        return round(((curr_avg - prev_avg) / prev_avg) * 100, 1)

    return {
        'averageAttendance': round(total_attendance / len(events), 1),
        'averageEngagementScore': round(total_engagement / len(events), 1),
        'totalBudget': round(total_budget, 2),
        'eventsThisMonth': events_this_month,
        'attendanceTrend': calculate_trend(last_month_events, prev_month_events, 'attendance'),
        'engagementTrend': calculate_trend(last_month_events, prev_month_events, 'engagement'),
        'budgetTrend': calculate_trend(last_month_events, prev_month_events, 'budget_spent'),
        'eventsTrend': len(last_month_events) - len(prev_month_events),
    }


def _calculate_attendance_over_time(events: List[Dict]) -> List[Dict[str, Any]]:
    """Calculate monthly attendance totals"""
    monthly_attendance = defaultdict(int)
    monthly_count = defaultdict(int)

    for event in events:
        month_name = event['month_name']
        monthly_attendance[month_name] += event['attendance']
        monthly_count[month_name] += 1

    # Return data for all 12 months (0 if no events)
    months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
              'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

    return [
        {
            'month': month,
            'attendance': round(monthly_attendance[month] / monthly_count[month])
                         if monthly_count[month] > 0 else 0
        }
        for month in months
    ]


def _calculate_engagement_over_time(events: List[Dict]) -> List[Dict[str, Any]]:
    """Calculate monthly engagement and attendance"""
    monthly_data = defaultdict(lambda: {'engagement': [], 'attendance': []})

    for event in events:
        month_name = event['month_name']
        monthly_data[month_name]['engagement'].append(event['engagement'])
        monthly_data[month_name]['attendance'].append(event['attendance'])

    months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
              'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

    return [
        {
            'month': month,
            'engagement': round(sum(monthly_data[month]['engagement']) / len(monthly_data[month]['engagement']))
                         if monthly_data[month]['engagement'] else 0,
            'attendance': round(sum(monthly_data[month]['attendance']) / len(monthly_data[month]['attendance']))
                         if monthly_data[month]['attendance'] else 0,
        }
        for month in months
    ]


def _calculate_event_frequency(events: List[Dict]) -> List[Dict[str, Any]]:
    """Count events per month"""
    monthly_count = defaultdict(int)

    for event in events:
        monthly_count[event['month_name']] += 1

    months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
              'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

    return [
        {'month': month, 'events': monthly_count[month]}
        for month in months
    ]


def _calculate_attendance_by_event_type(events: List[Dict]) -> List[Dict[str, Any]]:
    """Calculate average attendance and count by event type"""
    type_data = defaultdict(lambda: {'attendance': [], 'count': 0})

    for event in events:
        event_type = event['event_type']
        type_data[event_type]['attendance'].append(event['attendance'])
        type_data[event_type]['count'] += 1

    return [
        {
            'eventType': event_type,
            'averageAttendance': round(sum(data['attendance']) / len(data['attendance']))
                                if data['attendance'] else 0,
            'totalEvents': data['count']
        }
        for event_type, data in type_data.items()
    ]


def _calculate_engagement_by_event_type(events: List[Dict]) -> List[Dict[str, Any]]:
    """Calculate engagement score and average attendance by event type"""
    type_data = defaultdict(lambda: {'engagement': [], 'attendance': []})

    for event in events:
        event_type = event['event_type']
        type_data[event_type]['engagement'].append(event['engagement'])
        type_data[event_type]['attendance'].append(event['attendance'])

    return [
        {
            'eventType': event_type,
            'engagementScore': round(sum(data['engagement']) / len(data['engagement']))
                              if data['engagement'] else 0,
            'averageAttendance': round(sum(data['attendance']) / len(data['attendance']))
                                if data['attendance'] else 0,
        }
        for event_type, data in type_data.items()
    ]


def _calculate_event_type_distribution(events: List[Dict]) -> List[Dict[str, Any]]:
    """Count events by type"""
    type_count = defaultdict(int)

    for event in events:
        type_count[event['event_type']] += 1

    return [
        {'category': event_type, 'count': count}
        for event_type, count in type_count.items()
    ]


def _calculate_cost_efficiency(events: List[Dict]) -> List[Dict[str, Any]]:
    """Calculate attendance per dollar spent by event type"""
    type_data = defaultdict(lambda: {'attendance': 0, 'spent': 0})

    for event in events:
        event_type = event['event_type']
        type_data[event_type]['attendance'] += event['attendance']
        type_data[event_type]['spent'] += event['budget_spent']

    return [
        {
            'eventType': event_type,
            'attendancePerDollar': round(data['attendance'] / data['spent'], 2)
                                  if data['spent'] > 0 else 0,
            'totalSpent': round(data['spent'], 2)
        }
        for event_type, data in type_data.items()
    ]


def _calculate_attendance_by_location(events: List[Dict]) -> List[Dict[str, Any]]:
    """Calculate total attendance and average engagement by location"""
    location_data = defaultdict(lambda: {'attendance': 0, 'engagement': []})

    for event in events:
        location = event['location']
        location_data[location]['attendance'] += event['attendance']
        location_data[location]['engagement'].append(event['engagement'])

    return [
        {
            'location': location,
            'attendance': data['attendance'],
            'engagementScore': round(sum(data['engagement']) / len(data['engagement']))
                              if data['engagement'] else 0,
        }
        for location, data in location_data.items()
    ]


def _calculate_attendance_by_time_of_day(events: List[Dict]) -> List[Dict[str, Any]]:
    """Calculate attendance and engagement by time of day"""
    time_data = defaultdict(lambda: {'attendance': 0, 'engagement': []})

    for event in events:
        time_slot = get_time_slot(event['hour'])
        time_data[time_slot]['attendance'] += event['attendance']
        time_data[time_slot]['engagement'].append(event['engagement'])

    # Return in order
    slot_order = [
        "Morning (8-11am)",
        "Lunch (11am-2pm)",
        "Afternoon (2-5pm)",
        "Evening (5-8pm)",
        "Night (8-11pm)",
    ]

    return [
        {
            'timeSlot': time_slot,
            'attendance': time_data[time_slot]['attendance'],
            'engagementScore': round(sum(time_data[time_slot]['engagement']) /
                                    len(time_data[time_slot]['engagement']))
                              if time_data[time_slot]['engagement'] else 0,
        }
        for time_slot in slot_order
        if time_slot in time_data
    ]


def _calculate_budget_allocation(events: List[Dict]) -> List[Dict[str, Any]]:
    """Calculate total budget spent by category"""
    budget_by_category = defaultdict(float)

    for event in events:
        category = event['event_type'] 
        budget_by_category[category] += event['budget_spent']

    return [
        {
            'category': category,
            'amount': round(amount, 2)
        }
        for category, amount in budget_by_category.items()
    ]
