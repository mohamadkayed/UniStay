import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_text.dart';
import 'primary_button.dart';

// The full-screen "You're offline" state: wifi-off icon, text and a "Try again" button
class OfflineView extends StatelessWidget {
  final VoidCallback onRetry;
  final bool isChecking;

  const OfflineView({super.key, required this.onRetry, this.isChecking = false});

  @override
  Widget build(BuildContext context) {
    // Material: the button needs one, and this view can sit above the whole app
    return Material(
      color: AppColors.paper,
      child: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(32),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  width: 96,
                  height: 96,
                  decoration: BoxDecoration(color: AppColors.white, shape: BoxShape.circle, border: Border.all(color: AppColors.line)),
                  child: const Icon(Icons.wifi_off, size: 40, color: AppColors.ink),
                ),
                const SizedBox(height: 24),
                Text("You're offline", style: AppText.titleMedium, textAlign: TextAlign.center),
                const SizedBox(height: 8),
                Text('Check your Wi-Fi or mobile data, then try again.', style: AppText.body.copyWith(color: AppColors.muted), textAlign: TextAlign.center),
                const SizedBox(height: 24),
                PrimaryButton(text: 'Try again', icon: Icons.refresh, isLoading: isChecking, onPressed: onRetry),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
