import 'listing.dart';
import 'message.dart';

// A student's request about a dorm, with its messages (called "request" in the API)
class Inquiry {
  final String id;
  final String status; // pending, accepted, rejected, cancelled
  final String moveInDate;
  final String studentId;
  final String studentName;
  final String studentUniversity; // the campus name, for the owner's thread header
  final Listing dorm;
  final List<Message> messages;
  final int unreadCount; // messages from the other person that were not read yet
  final DateTime createdAt;

  Inquiry({
    required this.id,
    required this.status,
    required this.moveInDate,
    required this.studentId,
    required this.studentName,
    this.studentUniversity = '',
    required this.dorm,
    required this.messages,
    required this.createdAt,
    this.unreadCount = 0,
  });

  Message? get lastMessage => messages.isEmpty ? null : messages.last;

  // "Answered" = the last message was written by the owner. Otherwise the student is waiting.
  bool get isAnswered => lastMessage != null && lastMessage!.senderId != studentId;

  factory Inquiry.fromJson(Map<String, dynamic> json) {
    final student = (json['student'] as Map?) ?? {};
    return Inquiry(
      id: json['_id']?.toString() ?? '',
      status: json['status']?.toString() ?? 'pending',
      moveInDate: json['moveInDate']?.toString() ?? '',
      studentId: student['_id']?.toString() ?? '',
      studentName: student['fullName']?.toString() ?? '',
      studentUniversity: student['university']?.toString() ?? '',
      dorm: Listing.fromJson(Map<String, dynamic>.from(json['dorm'] as Map)),
      messages: ((json['messages'] as List?) ?? [])
          .map((item) => Message.fromJson(Map<String, dynamic>.from(item as Map)))
          .toList(),
      unreadCount: (json['unreadCount'] ?? 0).toInt(),
      createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? '') ?? DateTime.now(),
    );
  }
}
