// The logged-in person. role is 'student' or 'owner' (admins cannot log in on mobile).
class User {
  final String id;
  final String fullName;
  final String email;
  final String role;
  final String gender;
  final bool isVerified;

  User({
    required this.id,
    required this.fullName,
    required this.email,
    required this.role,
    this.gender = '',
    this.isVerified = false,
  });

  bool get isOwner => role == 'owner';
  bool get isStudent => role == 'student';

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['_id']?.toString() ?? '',
      fullName: json['fullName']?.toString() ?? '',
      email: json['email']?.toString() ?? '',
      role: json['role']?.toString() ?? 'student',
      gender: json['gender']?.toString() ?? '',
      isVerified: json['isVerified'] == true,
    );
  }
}
