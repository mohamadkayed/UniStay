import 'dart:async';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/widgets/alert_box.dart';
import '../../core/widgets/empty_state.dart';
import '../../core/widgets/info_card.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/secondary_button.dart';
import '../../providers/auth_provider.dart';
import 'widgets/verification_steps.dart';

// M04. Tells the user to open the link we emailed. The email comes from the register screen.
class VerifyEmailScreen extends StatefulWidget {
  final String? email;
  const VerifyEmailScreen({super.key, required this.email});

  @override
  State<VerifyEmailScreen> createState() => _VerifyEmailScreenState();
}

class _VerifyEmailScreenState extends State<VerifyEmailScreen> {
  static const _cooldownSeconds = 60;

  Timer? _timer;
  int _secondsLeft = _cooldownSeconds; // an email was just sent, so resend starts locked
  bool _isResending = false;
  String? _message;
  bool _isError = false;

  @override
  void initState() {
    super.initState();
    _startCooldown();
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _startCooldown() {
    _timer?.cancel();
    setState(() => _secondsLeft = _cooldownSeconds);
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (_secondsLeft <= 1) timer.cancel();
      setState(() => _secondsLeft--);
    });
  }

  Future<void> _handleResend() async {
    setState(() {
      _isResending = true;
      _message = null;
    });
    try {
      await context.read<AuthProvider>().resendVerification(widget.email!);
      if (!mounted) return;
      setState(() {
        _message = 'A new link is on its way.';
        _isError = false;
      });
      _startCooldown();
    } on ApiException catch (error) {
      if (!mounted) return;
      setState(() {
        _message = error.message;
        _isError = true;
      });
    }
    if (mounted) setState(() => _isResending = false);
  }

  Future<void> _openEmailApp() async {
    final opened = await launchUrl(Uri(scheme: 'mailto'));
    if (!opened && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('No email app found on this phone.')));
    }
  }

  @override
  Widget build(BuildContext context) {
    final email = widget.email;
    // Opened without an email (for example a saved link): nothing to verify here
    if (email == null) {
      return Scaffold(
        body: SafeArea(
          child: EmptyState(
            icon: Icons.mail_outline,
            title: 'No email to verify',
            text: 'Create an account first, then we send you a link.',
            buttonText: 'Create account',
            onButtonPressed: () => context.go('/register'),
          ),
        ),
      );
    }

    final canResend = _secondsLeft <= 0 && !_isResending;
    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 40, 20, 24),
          child: Column(
            children: [
              Container(
                width: 84,
                height: 84,
                decoration: BoxDecoration(
                  color: AppColors.white,
                  shape: BoxShape.circle,
                  border: Border.all(color: AppColors.line),
                ),
                child: const Icon(Icons.mail_outline, size: 36, color: AppColors.ink),
              ),
              const SizedBox(height: 24),
              Text('Check your inbox', style: AppText.title),
              const SizedBox(height: 8),
              Text('We sent a verification link to', style: AppText.body.copyWith(color: AppColors.muted)),
              const SizedBox(height: 2),
              Text(email, style: AppText.body.copyWith(fontWeight: FontWeight.w700), textAlign: TextAlign.center),
              const SizedBox(height: 28),
              const VerificationSteps(),
              const SizedBox(height: 28),
              const InfoCard(
                dotColor: AppColors.amberText,
                text: 'Waiting for verification. Tap the link in the email and the app opens logged in.',
              ),
              if (_message != null) ...[const SizedBox(height: 16), AlertBox(message: _message!, isError: _isError)],
              const SizedBox(height: 24),
              PrimaryButton(text: 'Open email app', icon: Icons.mail_outline, onPressed: _openEmailApp),
              const SizedBox(height: 10),
              SecondaryButton(
                text: canResend ? 'Resend email' : (_isResending ? 'Sending...' : 'Resend email in ${_secondsLeft}s'),
                onPressed: canResend ? _handleResend : null,
              ),
              const SizedBox(height: 8),
              TextButton(
                onPressed: () => context.go('/register'),
                style: TextButton.styleFrom(minimumSize: const Size(44, 44)),
                child: Text('Use a different email', style: AppText.caption.copyWith(color: AppColors.ink, decoration: TextDecoration.underline)),
              ),
              const SizedBox(height: 8),
              Text(
                'Can\'t find it? Check your spam folder.',
                style: AppText.small,
                textAlign: TextAlign.center,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
