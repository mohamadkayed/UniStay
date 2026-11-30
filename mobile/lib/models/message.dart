class Message {
  final String senderId;
  final String senderName;
  final String text;
  final DateTime createdAt;

  Message({required this.senderId, required this.senderName, required this.text, required this.createdAt});

  factory Message.fromJson(Map<String, dynamic> json) {
    final sender = (json['sender'] as Map?) ?? {};
    return Message(
      senderId: sender['_id']?.toString() ?? '',
      senderName: sender['fullName']?.toString() ?? '',
      text: json['text']?.toString() ?? '',
      createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? '') ?? DateTime.now(),
    );
  }
}
