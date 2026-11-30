import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/api/api_client.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/utils/validators.dart';
import '../../../core/widgets/alert_box.dart';
import '../../../core/widgets/app_text_field.dart';
import '../../../core/widgets/primary_button.dart';
import '../../../providers/auth_provider.dart';
import '../../../services/profile_service.dart';

// Account & password: shows the email and changes the password (PUT /users/me/password)
class AccountScreen extends StatefulWidget {
  const AccountScreen({super.key});

  @override
  State<AccountScreen> createState() => _AccountScreenState();
}

class _AccountScreenState extends State<AccountScreen> {
  final ProfileService _service = ProfileService();
  final TextEditingController _currentController = TextEditingController();
  final TextEditingController _newController = TextEditingController();
  final TextEditingController _confirmController = TextEditingController();
  Map<String, String> _errors = {};
  String? _errorMessage;
  String? _successMessage;
  bool _isSaving = false;

  @override
  void dispose() {
    _currentController.dispose();
    _newController.dispose();
    _confirmController.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    final errors = {
      'currentPassword': ?Validators.required(_currentController.text, 'Enter your current password'),
      'newPassword': ?Validators.newPassword(_newController.text),
      if (_confirmController.text != _newController.text) 'confirm': 'The passwords do not match',
    };
    setState(() {
      _errors = errors;
      _errorMessage = null;
      _successMessage = null;
    });
    if (errors.isNotEmpty) return;

    setState(() => _isSaving = true);
    try {
      await _service.changePassword(_currentController.text, _newController.text);
      if (!mounted) return;
      _currentController.clear();
      _newController.clear();
      _confirmController.clear();
      setState(() => _successMessage = 'Your password was changed.');
    } on ApiException catch (error) {
      if (mounted) {
        setState(() {
          _errorMessage = error.message;
          _errors = error.fieldErrors;
        });
      }
    }
    if (mounted) setState(() => _isSaving = false);
  }

  @override
  Widget build(BuildContext context) {
    final email = context.read<AuthProvider>().user?.email ?? '';
    return Scaffold(
      appBar: AppBar(title: const Text('Account & password')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Text('Email', style: AppText.caption.copyWith(color: AppColors.ink)),
          const SizedBox(height: 6),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(color: AppColors.soft, borderRadius: BorderRadius.circular(12)),
            child: Text(email, style: AppText.body.copyWith(color: AppColors.muted)),
          ),
          const SizedBox(height: 24),
          Text('Change password', style: AppText.heading),
          const SizedBox(height: 16),
          if (_errorMessage != null) ...[AlertBox(message: _errorMessage!), const SizedBox(height: 16)],
          if (_successMessage != null) ...[AlertBox(message: _successMessage!, isError: false), const SizedBox(height: 16)],
          AppTextField(label: 'Current password', controller: _currentController, obscureText: true, errorText: _errors['currentPassword']),
          const SizedBox(height: 16),
          AppTextField(label: 'New password', controller: _newController, obscureText: true, errorText: _errors['newPassword']),
          const SizedBox(height: 16),
          AppTextField(label: 'Confirm new password', controller: _confirmController, obscureText: true, errorText: _errors['confirm']),
          const SizedBox(height: 24),
          PrimaryButton(text: 'Change password', isLoading: _isSaving, onPressed: _save),
        ],
      ),
    );
  }
}
