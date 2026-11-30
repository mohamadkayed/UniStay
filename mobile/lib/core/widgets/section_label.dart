import 'package:flutter/material.dart';
import '../theme/app_text.dart';

// Small uppercase mono label above a section ("TOTAL MONTHLY")
class SectionLabel extends StatelessWidget {
  final String text;
  const SectionLabel(this.text, {super.key});

  @override
  Widget build(BuildContext context) {
    return Text(text.toUpperCase(), style: AppText.label);
  }
}
