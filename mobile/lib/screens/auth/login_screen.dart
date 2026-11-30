import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/utils/validators.dart';
import '../../core/widgets/alert_box.dart';
import '../../core/widgets/app_checkbox.dart';
import '../../core/widgets/app_text_field.dart';
import '../../core/widgets/info_card.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/section_label.dart';
import '../../core/widgets/unistay_logo.dart';
import '../../providers/auth_provider.dart';

// M05. After a good login AuthProvider has a user, and the router opens the student or owner home by itself.
class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();

  bool _hidePassword = true;
  bool _keepLoggedIn = true;
  bool _isSending = false;
  String? _generalError;
  bool _needsVerification = false; // the server said EMAIL_NOT_VERIFIED
  Map<String, String> _errors = {};

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _handleSubmit() async {
    final errors = <String, String>{};
    final emailError = Validators.email(_emailController.text);
    if (emailError != null) errors['email'] = emailError;
    if (_passwordController.text.isEmpty) errors['password'] = 'Password is required';

    setState(() {
      _errors = errors;
      _generalError = null;
      _needsVerification = false;
    });
    if (errors.isNotEmpty) return;

    setState(() => _isSending = true);
    try {
      await context.read<AuthProvider>().login(
            _emailController.text.trim(),
            _passwordController.text,
            keepLoggedIn: _keepLoggedIn,
          );
      // Nothing else to do: the router sees the new user and changes the page
    } on ApiException catch (error) {
      if (!mounted) return;
      if (error.code == 'ADMIN_USE_WEBSITE') {
        await _showAdminDialog(error.message);
      } else {
        setState(() {
          _generalError = error.message;
          _needsVerification = error.code == 'EMAIL_NOT_VERIFIED';
          _errors = error.fieldErrors;
        });
      }
    }
    if (mounted) setState(() => _isSending = false);
  }

  Future<void> _showAdminDialog(String message) {
    return showDialog<void>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Admin account'),
        content: Text(message),
        actions: [TextButton(onPressed: () => Navigator.of(context).pop(), child: const Text('OK'))],
      ),
    );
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
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const UniStayLogo(size: 26),
                  TextButton(
                    onPressed: () => context.go('/register'),
                    child: Text('Sign up', style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
                  ),
                ],
              ),
              const SizedBox(height: 32),
              const SectionLabel('Welcome back'),
              const SizedBox(height: 8),
              Text('Log in to UniStay', style: AppText.title),
              const SizedBox(height: 6),
              Text('Students and property owners sign in here.', style: AppText.body.copyWith(color: AppColors.muted)),
              const SizedBox(height: 24),
              if (_generalError != null) ...[
                AlertBox(message: _generalError!),
                if (_needsVerification)
                  TextButton(
                    onPressed: () => context.go('/verify-email', extra: _emailController.text.trim()),
                    child: const Text('Send me a new verification link'),
                  ),
                const SizedBox(height: 16),
              ],
              AppTextField(
                label: 'Email',
                controller: _emailController,
                keyboardType: TextInputType.emailAddress,
                errorText: _errors['email'],
                suffixIcon: const Icon(Icons.mail_outline, color: AppColors.inactive),
              ),
              const SizedBox(height: 16),
              _buildPasswordLabel(),
              const SizedBox(height: 6),
              AppTextField(
                label: '',
                controller: _passwordController,
                obscureText: _hidePassword,
                errorText: _errors['password'],
                suffixIcon: IconButton(
                  tooltip: _hidePassword ? 'Show password' : 'Hide password',
                  icon: Icon(_hidePassword ? Icons.visibility_outlined : Icons.visibility_off_outlined),
                  onPressed: () => setState(() => _hidePassword = !_hidePassword),
                ),
              ),
              const SizedBox(height: 8),
              AppCheckbox(
                value: _keepLoggedIn,
                onChanged: (value) => setState(() => _keepLoggedIn = value),
                label: Text('Keep me logged in', style: AppText.caption.copyWith(color: AppColors.ink)),
              ),
              const SizedBox(height: 16),
              PrimaryButton(text: 'Log in', isLoading: _isSending, onPressed: _handleSubmit),
              const SizedBox(height: 32),
              const InfoCard(
                icon: Icons.info_outline,
                text: 'The app opens your student or owner space based on your account. Admins use the website.',
              ),
            ],
          ),
        ),
      ),
    );
  }

  // "Password" on the left, "Forgot password?" on the right
  Widget _buildPasswordLabel() {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text('Password', style: AppText.caption.copyWith(color: AppColors.ink)),
        InkWell(
          onTap: () => context.push('/forgot-password'),
          child: ConstrainedBox(
            constraints: const BoxConstraints(minHeight: 44),
            child: Center(child: Text('Forgot password?', style: AppText.caption.copyWith(color: AppColors.ink, decoration: TextDecoration.underline))),
          ),
        ),
      ],
    );
  }
}
