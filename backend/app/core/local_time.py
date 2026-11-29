"""Pakistan time (UTC+5, no daylight saving), so dates are right whatever the server's time zone."""

from datetime import date, datetime, time, timedelta, timezone

LOCAL_TIME = timezone(timedelta(hours=5))


def get_start_of_day(day: date) -> datetime:
    return datetime.combine(day, time.min, LOCAL_TIME)


def get_start_of_week() -> datetime:
    """Monday. "This week" on the dashboards means Monday to today (DECISIONS.md)."""
    today = datetime.now(LOCAL_TIME).date()
    return get_start_of_day(today - timedelta(days=today.weekday()))


def format_date_time(moment: datetime) -> str:
    """For example "27 Nov 2026 14:05"."""
    local = moment.astimezone(LOCAL_TIME)
    return f"{local.day} {local:%b %Y %H:%M}"
