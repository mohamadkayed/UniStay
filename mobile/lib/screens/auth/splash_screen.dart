import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/widgets/unistay_logo.dart';

// M01. Black screen shown while AuthProvider reads the saved login (at least 1.5 seconds).
// The router moves on by itself when AuthProvider is ready.
class SplashScreen extends StatelessWidget {
  const SplashScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.ink,
      body: Stack(
        children: [
          // Huge faint mark, cut off by the bottom right corner
          Positioned(
            right: -110,
            bottom: -110,
            child: Opacity(
              opacity: 0.07,
              child: const UniStayMark(size: 380, color: AppColors.white),
            ),
          ),
          Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const UniStayMark(size: 72, color: AppColors.white),
                const SizedBox(height: 16),
                Text('UniStay', style: AppText.display.copyWith(color: AppColors.white)),
              ],
            ),
          ),
          Positioned(
            left: 20,
            right: 20,
            bottom: 40,
            child: Text(
              'SMART STUDENT HOUSING FOR LEBANON',
              textAlign: TextAlign.center,
              style: AppText.label.copyWith(color: AppColors.onDarkMuted),
            ),
          ),
        ],
      ),
    );
  }
}
