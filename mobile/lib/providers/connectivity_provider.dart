import 'dart:async';
import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter/foundation.dart';

// Knows if the phone has a network. When it is off, the app shows the "You're offline" screen.
class ConnectivityProvider extends ChangeNotifier {
  final Connectivity _connectivity = Connectivity();
  StreamSubscription<List<ConnectivityResult>>? _subscription;

  bool isOffline = false;
  bool isChecking = false;

  ConnectivityProvider() {
    _connectivity.checkConnectivity().then(_update);
    _subscription = _connectivity.onConnectivityChanged.listen(_update);
  }

  // Offline = every network type is "none"
  void _update(List<ConnectivityResult> results) {
    final offline = results.every((result) => result == ConnectivityResult.none);
    if (offline == isOffline) return;
    isOffline = offline;
    notifyListeners();
  }

  // The "Try again" button: checks once more
  Future<void> recheck() async {
    isChecking = true;
    notifyListeners();
    _update(await _connectivity.checkConnectivity());
    isChecking = false;
    notifyListeners();
  }

  @override
  void dispose() {
    _subscription?.cancel();
    super.dispose();
  }
}
