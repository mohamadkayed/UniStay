import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/utils/validators.dart';
import '../../core/widgets/alert_box.dart';
import '../../core/widgets/app_text_field.dart';
import '../../core/widgets/icon_circle_button.dart';
import '../../core/widgets/info_card.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/section_label.dart';
import '../../providers/auth_provider.dart';

// M06. Sends the reset link. The link opens the website, where the new password is chosen.
class ForgotPasswordScreen extends StatefulWidget {
  const ForgotPasswordScreen({super.key});

  @override
  State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
  final _emailController = TextEditingController();
  bool _isSending = false;
  String? _emailError;
  String? _generalError;

  @override
  void dispose() {
    _emailController.dispose();
    super.dispose();
  }

  Future<void> _handleSubmit() async {
    final error = Validators.email(_emailController.text);
    setState(() {
      _emailError = error;
      _generalError = null;
    });
    if (error != null) return;

    setState(() => _isSending = true);
    try {
      await context.read<AuthProvider>().forgotPassword(_emailController.text.trim());
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('If this email has an account, a reset link is on its way.')),
      );
    } on ApiException catch (exception) {
      if (mounted) setState(() => _generalError = exception.fieldErrors['email'] ?? exception.message);
    }
    if (mounted) setState(() => _isSending = false);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 12, 20, 24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              IconCircleButton(
                icon: Icons.arrow_back,
                tooltip: 'Back',
                onPressed: () => context.canPop() ? context.pop() : context.go('/login'),
              ),
              const SizedBox(height: 32),
              Container(
                width: 64,
                height: 64,
                decoration: BoxDecoration(
                  color: AppColors.white,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: AppColors.line),
                ),
                child: const Icon(Icons.lock_outline, size: 28, color: AppColors.ink),
              ),
              const SizedBox(height: 24),
              const SectionLabel('Account help'),
              const SizedBox(height: 8),
              Text('Forgot your password?', style: AppText.title),
              const SizedBox(height: 6),
              Text(
                'Enter your email and we will send you a link to reset it.',
                style: AppText.body.copyWith(color: AppColors.muted),
              ),
              const SizedBox(height: 24),
              if (_generalError != null) ...[AlertBox(message: _generalError!), const SizedBox(height: 16)],
              AppTextField(
                label: 'Email',
                controller: _emailController,
                keyboardType: TextInputType.emailAddress,
                errorText: _emailError,
              ),
              const SizedBox(height: 20),
              PrimaryButton(text: 'Send reset link', isLoading: _isSending, onPressed: _handleSubmit),
              const SizedBox(height: 24),
              const InfoCard(
                icon: Icons.language,
                text: 'The link opens the UniStay website, where you choose a new password. Then log in here again.',
              ),
              const SizedBox(height: 16),
              Center(
                child: TextButton(
                  onPressed: () => context.canPop() ? context.pop() : context.go('/login'),
                  style: TextButton.styleFrom(minimumSize: const Size(44, 44)),
                  child: Text('Back to log in', style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
