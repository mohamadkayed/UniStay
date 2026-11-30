import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../../core/widgets/offline_view.dart';
import '../../providers/connectivity_provider.dart';

// M28. The /offline page: the same state as the global overlay. When the network is back it leaves.
class OfflineScreen extends StatelessWidget {
  const OfflineScreen({super.key});

  Future<void> _retry(BuildContext context) async {
    final connectivity = context.read<ConnectivityProvider>();
    await connectivity.recheck();
    // The router sends a logged in person to their home and a logged out one to Login
    if (!connectivity.isOffline && context.mounted) context.go('/login');
  }

  @override
  Widget build(BuildContext context) {
    final connectivity = context.watch<ConnectivityProvider>();
    return Scaffold(body: OfflineView(onRetry: () => _retry(context), isChecking: connectivity.isChecking));
  }
}
