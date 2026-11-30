import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/connectivity_provider.dart';
import '../api/api_client.dart';
import '../theme/app_colors.dart';
import '../theme/app_text.dart';
import 'secondary_button.dart';

// Error message with a "Try again" button.
// When the error is "no connection", it says so, and it tries again by itself when the network is back.
class ErrorRetry extends StatefulWidget {
  final String message;
  final VoidCallback onRetry;

  const ErrorRetry({super.key, required this.message, required this.onRetry});

  @override
  State<ErrorRetry> createState() => _ErrorRetryState();
}

class _ErrorRetryState extends State<ErrorRetry> {
  late final ConnectivityProvider _connectivity = context.read<ConnectivityProvider>();
  late bool _wasOffline = _connectivity.isOffline;

  @override
  void initState() {
    super.initState();
    _connectivity.addListener(_onConnectivityChanged);
  }

  @override
  void dispose() {
    _connectivity.removeListener(_onConnectivityChanged);
    super.dispose();
  }

  void _onConnectivityChanged() {
    if (_wasOffline && !_connectivity.isOffline) widget.onRetry();
    _wasOffline = _connectivity.isOffline;
  }

  @override
  Widget build(BuildContext context) {
    final isNoConnection = widget.message == ApiException.noConnectionMessage;
    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 72,
              height: 72,
              decoration: BoxDecoration(color: isNoConnection ? AppColors.soft : AppColors.redBg, shape: BoxShape.circle),
              child: Icon(isNoConnection ? Icons.wifi_off : Icons.error_outline, size: 30, color: isNoConnection ? AppColors.ink : AppColors.redText),
            ),
            const SizedBox(height: 20),
            Text(isNoConnection ? "You're offline" : 'Something went wrong', style: AppText.heading),
            const SizedBox(height: 8),
            Text(widget.message, style: AppText.body.copyWith(color: AppColors.muted), textAlign: TextAlign.center),
            const SizedBox(height: 24),
            SecondaryButton(text: 'Try again', icon: Icons.refresh, onPressed: widget.onRetry),
          ],
        ),
      ),
    );
  }
}
