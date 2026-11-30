class NotificationItem {
  final String id;
  final String type;
  final String title;
  final String message;
  final String link;
  final String? listingId; // the dorm this is about, when the server knows it
  final bool isRead;
  final DateTime createdAt;

  NotificationItem({
    required this.id,
    required this.type,
    required this.title,
    required this.message,
    required this.link,
    required this.listingId,
    required this.isRead,
    required this.createdAt,
  });

  // The website link of a message notification is "/student/requests/<id>": the id is the thread
  String? get inquiryId {
    final match = RegExp(r'^/student/requests/([a-f0-9]{24})$').firstMatch(link);
    return match?.group(1);
  }

  // Which chip it belongs to: messages, listings or reports (system notices)
  String get group {
    if (['inquiry_reply', 'new_inquiry', 'roommate_request'].contains(type)) return 'messages';
    if (['system'].contains(type)) return 'reports';
    return 'listings';
  }

  NotificationItem copyAsRead() {
    return NotificationItem(
      id: id, type: type, title: title, message: message, link: link, listingId: listingId, isRead: true, createdAt: createdAt,
    );
  }

  factory NotificationItem.fromJson(Map<String, dynamic> json) {
    return NotificationItem(
      id: json['_id']?.toString() ?? '',
      type: json['type']?.toString() ?? '',
      title: json['title']?.toString() ?? '',
      message: json['message']?.toString() ?? '',
      link: json['link']?.toString() ?? '',
      listingId: json['listing']?.toString(),
      isRead: json['isRead'] == true,
      createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? '') ?? DateTime.now(),
    );
  }
}
