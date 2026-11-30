import 'dart:async';
import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/listing_card.dart';
import '../../../services/cost_service.dart';

// The amber bar "Students will see this true monthly cost". The number comes from the backend.
class TrueCostBar extends StatefulWidget {
  final double? rent;
  final List<Map<String, dynamic>> costs;

  const TrueCostBar({super.key, required this.rent, required this.costs});

  @override
  State<TrueCostBar> createState() => _TrueCostBarState();
}

class _TrueCostBarState extends State<TrueCostBar> {
  final CostService _service = CostService();
  Timer? _timer;
  double? _monthly;
  bool _hasFailed = false;

  @override
  void initState() {
    super.initState();
    _calculateSoon();
  }

  @override
  void didUpdateWidget(TrueCostBar oldWidget) {
    super.didUpdateWidget(oldWidget);
    final changed = widget.rent != oldWidget.rent || widget.costs.toString() != oldWidget.costs.toString();
    if (changed) _calculateSoon();
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  // Waits 400 ms after the last change, so we do not call the server on every key
  void _calculateSoon() {
    _timer?.cancel();
    _timer = Timer(const Duration(milliseconds: 400), _calculate);
  }

  Future<void> _calculate() async {
    final rent = widget.rent;
    if (rent == null || rent <= 0) {
      if (mounted) setState(() => _monthly = null);
      return;
    }
    try {
      final result = await _service.calculate(
        rent: rent,
        costs: widget.costs.map((cost) => {'name': cost['name'], 'amount': cost['amount']}).toList(),
      );
      if (mounted) {
        setState(() {
          _monthly = result.monthly;
          _hasFailed = false;
        });
      }
    } catch (_) {
      if (mounted) setState(() => _hasFailed = true);
    }
  }

  @override
  Widget build(BuildContext context) {
    final text = _hasFailed ? 'Could not calculate' : (_monthly == null ? '—' : formatMoney(_monthly!));
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: AppColors.amberBg, borderRadius: BorderRadius.circular(16)),
      child: Row(
        children: [
          Expanded(child: Text('Students will see this true monthly cost', style: AppText.caption.copyWith(color: AppColors.amberText))),
          const SizedBox(width: 12),
          Text(text, style: AppText.heading.copyWith(color: AppColors.amberText)),
          if (_monthly != null) Text(' /bed', style: AppText.caption.copyWith(color: AppColors.amberText)),
        ],
      ),
    );
  }
}
