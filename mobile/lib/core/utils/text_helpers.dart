import 'package:intl/intl.dart';

// "Rana Haddad" -> "RH"
String initialsOf(String name) {
  final words = name.trim().split(RegExp(r'\s+')).where((word) => word.isNotEmpty).toList();
  if (words.isEmpty) return '?';
  return words.take(2).map((word) => word[0].toUpperCase()).join();
}

DateTime _dayOf(DateTime date) => DateTime(date.year, date.month, date.day);

// How many calendar days ago (0 = today)
int daysAgo(DateTime date) => _dayOf(DateTime.now()).difference(_dayOf(date.toLocal())).inDays;

// Short time for lists: "9:41 AM", "Yesterday", "Mon", "12 Mar"
String shortTime(DateTime date) {
  final local = date.toLocal();
  final days = daysAgo(local);
  if (days <= 0) return DateFormat('h:mm a').format(local);
  if (days == 1) return 'Yesterday';
  if (days < 7) return DateFormat('EEE').format(local);
  return DateFormat('d MMM').format(local);
}

// Separator between the days of a chat: "TODAY", "YESTERDAY", "12 MAR"
String dayLabel(DateTime date) {
  final days = daysAgo(date);
  if (days <= 0) return 'TODAY';
  if (days == 1) return 'YESTERDAY';
  return DateFormat('d MMM').format(date.toLocal()).toUpperCase();
}

bool isSameDay(DateTime first, DateTime second) => daysAgo(first) == daysAgo(second);

// "today", "yesterday", "5 days ago"
String agoText(DateTime date) {
  final days = daysAgo(date);
  if (days <= 0) return 'today';
  if (days == 1) return 'yesterday';
  return '$days days ago';
}
