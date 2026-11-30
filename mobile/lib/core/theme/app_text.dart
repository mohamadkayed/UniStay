import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'app_colors.dart';

// The text styles of the app: title 28/600, heading 18/600, body 15/400, caption 13/500
class AppText {
  static TextStyle title = GoogleFonts.geist(fontSize: 28, fontWeight: FontWeight.w600, color: AppColors.ink);
  static TextStyle heading = GoogleFonts.geist(fontSize: 18, fontWeight: FontWeight.w600, color: AppColors.ink);
  static TextStyle body = GoogleFonts.geist(fontSize: 15, fontWeight: FontWeight.w400, color: AppColors.ink);
  static TextStyle caption = GoogleFonts.geist(fontSize: 13, fontWeight: FontWeight.w500, color: AppColors.muted);

  // Smaller and bigger versions of the same styles
  static TextStyle small = GoogleFonts.geist(fontSize: 12, fontWeight: FontWeight.w500, color: AppColors.muted);
  static TextStyle tiny = GoogleFonts.geist(fontSize: 11, fontWeight: FontWeight.w500, color: AppColors.muted);
  static TextStyle headingLarge = GoogleFonts.geist(fontSize: 20, fontWeight: FontWeight.w600, color: AppColors.ink);
  static TextStyle titleMedium = GoogleFonts.geist(fontSize: 24, fontWeight: FontWeight.w600, color: AppColors.ink);
  static TextStyle display = GoogleFonts.geist(fontSize: 40, fontWeight: FontWeight.w600, color: AppColors.ink);

  // Small uppercase labels ("TOTAL MONTHLY")
  static TextStyle label = GoogleFonts.geistMono(
    fontSize: 11,
    letterSpacing: 11 * 0.08,
    color: AppColors.muted,
  );
}
