// Form checks. They follow the same rules as the server (and the website), so errors show before sending.
// Each function returns an error text, or null when the value is fine.
class Validators {
  static final _emailPattern = RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$');

  static String? fullName(String value) {
    if (value.trim().length < 3) return 'Enter your full name';
    return null;
  }

  static String? email(String value) {
    if (!_emailPattern.hasMatch(value.trim())) return 'Enter a valid email';
    return null;
  }

  // Lebanese number without +961: 8 digits
  static String? phone(String value) {
    if (!RegExp(r'^\d{8}$').hasMatch(value.trim())) return 'Enter an 8-digit Lebanese number';
    return null;
  }

  static String? newPassword(String value) {
    if (value.length < 8) return 'Password must be at least 8 characters';
    if (!RegExp(r'[a-zA-Z]').hasMatch(value)) return 'Password must contain at least one letter';
    if (!RegExp(r'\d').hasMatch(value)) return 'Password must contain at least one number';
    return null;
  }

  static String? required(String? value, String message) {
    if (value == null || value.trim().isEmpty) return message;
    return null;
  }
}
