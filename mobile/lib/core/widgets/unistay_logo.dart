import 'package:flutter/material.dart';
import '../theme/app_colors.dart';

// The UniStay mark: a thick U with slanted arm tops (higher on the inner side) and a small diamond above it.
// Everything is drawn on a 100 x 100 grid, then scaled to the real size.
class UniStayMark extends StatelessWidget {
  final double size;
  final Color color;
  const UniStayMark({super.key, this.size = 32, this.color = AppColors.ink});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(size: Size(size, size), painter: _MarkPainter(color));
  }
}

class _MarkPainter extends CustomPainter {
  final Color color;
  _MarkPainter(this.color);

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 100, size.height / 100);
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.fill;

    final diamond = Path()
      ..moveTo(50, 2)
      ..lineTo(60, 12)
      ..lineTo(50, 22)
      ..lineTo(40, 12)
      ..close();

    final letterU = Path()
      ..moveTo(12, 42) // outer left top (lower)
      ..lineTo(36, 30) // inner left top (higher)
      ..lineTo(36, 62)
      ..quadraticBezierTo(36, 70, 50, 70)
      ..quadraticBezierTo(64, 70, 64, 62)
      ..lineTo(64, 30) // inner right top (higher)
      ..lineTo(88, 42) // outer right top (lower)
      ..lineTo(88, 66)
      ..quadraticBezierTo(88, 94, 50, 94)
      ..quadraticBezierTo(12, 94, 12, 66)
      ..close();

    canvas.drawPath(diamond, paint);
    canvas.drawPath(letterU, paint);
  }

  @override
  bool shouldRepaint(_MarkPainter oldDelegate) => oldDelegate.color != color;
}

// Mark + "UniStay" next to it. Black on light backgrounds, white on dark ones.
class UniStayLogo extends StatelessWidget {
  final double size;
  final Color color;
  const UniStayLogo({super.key, this.size = 28, this.color = AppColors.ink});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        UniStayMark(size: size, color: color),
        SizedBox(width: size * 0.3),
        Text(
          'UniStay',
          style: TextStyle(fontSize: size * 0.75, fontWeight: FontWeight.w600, color: color, letterSpacing: -0.3),
        ),
      ],
    );
  }
}
