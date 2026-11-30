import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../../core/api/api_client.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/alert_box.dart';
import '../../../core/widgets/app_text_field.dart';
import '../../../core/widgets/primary_button.dart';
import '../../../core/widgets/sheet_handle.dart';
import '../../../services/inquiry_service.dart';

// Bottom sheet: message + move-in date. Closes with the id of the new request, or null.
class SendInquirySheet extends StatefulWidget {
  final String listingId;
  const SendInquirySheet({super.key, required this.listingId});

  @override
  State<SendInquirySheet> createState() => _SendInquirySheetState();
}

class _SendInquirySheetState extends State<SendInquirySheet> {
  final _messageController = TextEditingController(text: 'Hi! Is this room still available?');
  DateTime _moveInDate = DateTime.now().add(const Duration(days: 14));
  bool _isSending = false;
  String? _generalError;
  Map<String, String> _errors = {};

  @override
  void dispose() {
    _messageController.dispose();
    super.dispose();
  }

  Future<void> _pickDate() async {
    final today = DateTime.now();
    final picked = await showDatePicker(
      context: context,
      initialDate: _moveInDate,
      firstDate: DateTime(today.year, today.month, today.day),
      lastDate: today.add(const Duration(days: 365)),
    );
    if (picked != null) setState(() => _moveInDate = picked);
  }

  Future<void> _handleSend() async {
    final message = _messageController.text.trim();
    if (message.length < 10) {
      setState(() => _errors = {'message': 'Write at least 10 characters'});
      return;
    }
    setState(() {
      _isSending = true;
      _errors = {};
      _generalError = null;
    });
    try {
      final requestId = await InquiryService().create(
        dormId: widget.listingId,
        message: message,
        moveInDate: DateFormat('yyyy-MM-dd').format(_moveInDate),
      );
      if (mounted) Navigator.of(context).pop(requestId);
    } on ApiException catch (error) {
      if (!mounted) return;
      setState(() {
        _errors = error.fieldErrors;
        _generalError = error.message;
        _isSending = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      // Lifts the sheet above the keyboard
      padding: EdgeInsets.only(bottom: MediaQuery.of(context).viewInsets.bottom),
      child: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SheetHandle(),
              Text('Send inquiry', style: AppText.heading),
              const SizedBox(height: 16),
              if (_generalError != null) ...[AlertBox(message: _generalError!), const SizedBox(height: 12)],
              AppTextField(label: 'Message', controller: _messageController, maxLines: 4, errorText: _errors['message']),
              const SizedBox(height: 14),
              Text('Move-in date', style: AppText.caption.copyWith(color: AppColors.ink)),
              const SizedBox(height: 6),
              InkWell(
                onTap: _pickDate,
                borderRadius: BorderRadius.circular(12),
                child: Container(
                  height: 50,
                  padding: const EdgeInsets.symmetric(horizontal: 14),
                  decoration: BoxDecoration(
                    color: AppColors.white,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: _errors['moveInDate'] == null ? AppColors.line : AppColors.redText),
                  ),
                  child: Row(
                    children: [
                      Expanded(child: Text(DateFormat.yMMMd().format(_moveInDate), style: AppText.body)),
                      const Icon(Icons.calendar_today_outlined, size: 18, color: AppColors.muted),
                    ],
                  ),
                ),
              ),
              if (_errors['moveInDate'] != null) Text(_errors['moveInDate']!, style: AppText.caption.copyWith(color: AppColors.redText)),
              const SizedBox(height: 20),
              PrimaryButton(text: 'Send inquiry', isLoading: _isSending, onPressed: _handleSend),
            ],
          ),
        ),
      ),
    );
  }
}
