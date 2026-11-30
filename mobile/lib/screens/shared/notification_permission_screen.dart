import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:provider/provider.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/utils/app_settings.dart';
import '../../core/widgets/primary_button.dart';
import '../../providers/auth_provider.dart';

// M27. Asks to turn notifications on. It shows once after the first login, and from Profile when the person wants.
class NotificationPermissionScreen extends StatefulWidget {
  const NotificationPermissionScreen({super.key});

  @override
  State<NotificationPermissionScreen> createState() => _NotificationPermissionScreenState();
}

class _NotificationPermissionScreenState extends State<NotificationPermissionScreen> {
  bool _isAsking = false;

  // Both buttons end here: remember that the screen was answered, then go to the home of the role
  Future<void> _finish({required bool turnedOn}) async {
    final auth = context.read<AuthProvider>();
    await AppSettings.setPush(turnedOn);
    await auth.markPermissionPromptSeen();
    if (mounted) context.go(auth.role == 'owner' ? '/owner/dashboard' : '/student/home');
  }

  Future<void> _turnOn() async {
    setState(() => _isAsking = true);
    // On Android 13+ this opens the system question. On older versions it is allowed already.
    final status = await Permission.notification.request();
    await _finish(turnedOn: status.isGranted);
  }

  @override
  Widget build(BuildContext context) {
    final isOwner = context.read<AuthProvider>().role == 'owner';
    final rows = isOwner
        ? const [
            (Icons.chat_bubble_outline, 'Students send you inquiries'),
            (Icons.event_available_outlined, 'Reminders to confirm availability'),
            (Icons.fact_check_outlined, 'Listing approval decisions'),
          ]
        : const [
            (Icons.chat_bubble_outline, 'Owners reply to your inquiries'),
            (Icons.trending_down, 'Price drops on saved homes'),
            (Icons.home_outlined, 'Availability and listing decisions'),
          ];

    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(24, 32, 24, 24),
          child: Column(
            children: [
              Stack(
                alignment: Alignment.center,
                children: [
                  Container(
                    width: 112,
                    height: 112,
                    decoration: BoxDecoration(color: AppColors.ink, borderRadius: BorderRadius.circular(32)),
                    child: const Icon(Icons.notifications_none, size: 52, color: AppColors.white),
                  ),
                  // The small dot of the bell
                  Positioned(
                    top: 28,
                    right: 30,
                    child: Container(width: 14, height: 14, decoration: BoxDecoration(color: AppColors.white, shape: BoxShape.circle, border: Border.all(color: AppColors.ink, width: 2))),
                  ),
                ],
              ),
              const SizedBox(height: 28),
              Text("Don't miss a reply", style: AppText.title, textAlign: TextAlign.center),
              const SizedBox(height: 8),
              Text('Turn on notifications so you know right away when something changes.', style: AppText.body.copyWith(color: AppColors.muted), textAlign: TextAlign.center),
              const SizedBox(height: 24),
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.line)),
                child: Column(
                  children: [
                    for (final row in rows)
                      Padding(
                        padding: const EdgeInsets.symmetric(vertical: 8),
                        child: Row(
                          children: [
                            Container(
                              width: 40,
                              height: 40,
                              decoration: BoxDecoration(color: AppColors.soft, borderRadius: BorderRadius.circular(12)),
                              child: Icon(row.$1, size: 20, color: AppColors.ink),
                            ),
                            const SizedBox(width: 12),
                            Expanded(child: Text(row.$2, style: AppText.body)),
                          ],
                        ),
                      ),
                  ],
                ),
              ),
              const SizedBox(height: 24),
              PrimaryButton(text: 'Turn on notifications', isLoading: _isAsking, onPressed: _turnOn),
              const SizedBox(height: 4),
              TextButton(
                onPressed: _isAsking ? null : () => _finish(turnedOn: false),
                style: TextButton.styleFrom(minimumSize: const Size.fromHeight(48)),
                child: Text('Not now', style: AppText.body.copyWith(color: AppColors.muted)),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
