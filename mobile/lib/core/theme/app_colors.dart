import 'package:flutter/material.dart';

// Same palette as the website (monochrome, Vercel style)
class AppColors {
  static const ink = Color(0xFF0A0A0A); // text, primary buttons, active
  static const paper = Color(0xFFF6F6F4); // screen background
  static const white = Color(0xFFFFFFFF); // cards, sheets
  static const line = Color(0xFFE6E6E3); // borders
  static const muted = Color(0xFF666660); // secondary text
  static const soft = Color(0xFFEFEFEC); // icon tiles
  static const inactive = Color(0xFF8A8A84); // bottom nav, inactive

  static const onDarkMuted = Color(0xFFC9C9C4); // small text on black (splash)

  // Status colors: text color + background color
  static const greenText = Color(0xFF1E6F3A);
  static const greenBg = Color(0xFFE6F3EA);
  static const amberText = Color(0xFF7A4A00);
  static const amberBg = Color(0xFFFBEED6);
  static const redText = Color(0xFFB42318);
  static const redBg = Color(0xFFFDECEA);
}
