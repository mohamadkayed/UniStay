// Where the app finds the server. The values come from --dart-define when you run or build:
//   flutter run --dart-define=API_URL=http://192.168.1.20:5000/api
// Without it, the Android emulator address is used (10.0.2.2 is the emulator's name for your PC).
class ApiConfig {
  static const String baseUrl = String.fromEnvironment('API_URL', defaultValue: 'http://10.0.2.2:5000/api');

  // The UniStay website. The privacy and terms pages open from it.
  static const String websiteUrl = String.fromEnvironment('WEBSITE_URL', defaultValue: 'http://localhost:5173');
}
