import 'package:shared_preferences/shared_preferences.dart';

// The switches of the Settings screen, saved on the phone.
// The server has no endpoint for notification settings yet, so shared_preferences keeps them.
class AppSettings {
  static const _pushKey = 'setting_push';
  static const _emailKey = 'setting_email';
  static const _extraKey = 'setting_extra'; // price drops (student) or availability reminders (owner)

  // All three are on until the person turns them off
  static Future<bool> isPushOn() async => (await SharedPreferences.getInstance()).getBool(_pushKey) ?? true;
  static Future<bool> isEmailOn() async => (await SharedPreferences.getInstance()).getBool(_emailKey) ?? true;
  static Future<bool> isExtraOn() async => (await SharedPreferences.getInstance()).getBool(_extraKey) ?? true;

  static Future<void> setPush(bool value) async => (await SharedPreferences.getInstance()).setBool(_pushKey, value);
  static Future<void> setEmail(bool value) async => (await SharedPreferences.getInstance()).setBool(_emailKey, value);
  static Future<void> setExtra(bool value) async => (await SharedPreferences.getInstance()).setBool(_extraKey, value);
}
