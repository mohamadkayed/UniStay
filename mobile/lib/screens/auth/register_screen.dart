import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/utils/validators.dart';
import '../../core/widgets/alert_box.dart';
import '../../core/widgets/app_checkbox.dart';
import '../../core/widgets/app_dropdown.dart';
import '../../core/widgets/app_text_field.dart';
import '../../core/widgets/icon_circle_button.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/section_label.dart';
import '../../providers/auth_provider.dart';
import '../../services/listing_service.dart';
import 'widgets/role_selector.dart';

// M03. Creates the account, then goes to "check your inbox".
class RegisterScreen extends StatefulWidget {
  const RegisterScreen({super.key});

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _phoneController = TextEditingController();
  final _passwordController = TextEditingController();

  String _role = 'student';
  String? _gender;
  String? _universityId;
  bool _hidePassword = true;
  bool _agreed = false;

  bool _isSending = false;
  String? _generalError;
  Map<String, String> _errors = {}; // field name -> message, shown under the field

  // The universities for the dropdown
  List<Map<String, dynamic>> _universities = [];
  bool _isLoadingUniversities = true;
  String? _universitiesError;

  @override
  void initState() {
    super.initState();
    _loadUniversities();
  }

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _loadUniversities() async {
    setState(() {
      _isLoadingUniversities = true;
      _universitiesError = null;
    });
    try {
      final list = await ListingService().getUniversities();
      if (!mounted) return;
      setState(() => _universities = list);
    } on ApiException catch (error) {
      if (mounted) setState(() => _universitiesError = error.message);
    }
    if (mounted) setState(() => _isLoadingUniversities = false);
  }

  // Returns the field errors. Empty map = the form is fine.
  Map<String, String> _validate() {
    final errors = <String, String>{};
    void check(String field, String? message) {
      if (message != null) errors[field] = message;
    }

    check('fullName', Validators.fullName(_nameController.text));
    check('email', Validators.email(_emailController.text));
    check('phone', Validators.phone(_phoneController.text));
    check('gender', Validators.required(_gender, 'Please choose your gender'));
    if (_role == 'student' && _universities.isNotEmpty) {
      check('university', Validators.required(_universityId, 'Choose your university'));
    }
    check('password', Validators.newPassword(_passwordController.text));
    if (!_agreed) errors['terms'] = 'You must agree to continue';
    return errors;
  }

  Future<void> _handleSubmit() async {
    final errors = _validate();
    setState(() {
      _errors = errors;
      _generalError = null;
    });
    if (errors.isNotEmpty) return;

    setState(() => _isSending = true);
    final email = _emailController.text.trim();
    try {
      await context.read<AuthProvider>().register(
            fullName: _nameController.text.trim(),
            email: email,
            phone: _phoneController.text.trim(),
            password: _passwordController.text,
            role: _role,
            gender: _gender!,
            university: _role == 'student' ? _universityId : null,
          );
      if (!mounted) return;
      context.go('/verify-email', extra: email);
    } on ApiException catch (error) {
      if (!mounted) return;
      setState(() {
        _errors = error.fieldErrors;
        // "This email is already in use." belongs under the email field
        if (error.statusCode == 409) {
          _errors = {'email': error.message};
        } else {
          _generalError = error.message;
        }
      });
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
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  IconCircleButton(
                    icon: Icons.arrow_back,
                    tooltip: 'Back',
                    onPressed: () => context.canPop() ? context.pop() : context.go('/login'),
                  ),
                  TextButton(
                    onPressed: () => context.go('/login'),
                    child: Text('Log in', style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
                  ),
                ],
              ),
              const SizedBox(height: 24),
              const SectionLabel('Create account'),
              const SizedBox(height: 8),
              Text('Join UniStay', style: AppText.title),
              const SizedBox(height: 6),
              Text('Free for students and property owners.', style: AppText.body.copyWith(color: AppColors.muted)),
              const SizedBox(height: 24),
              if (_generalError != null) ...[AlertBox(message: _generalError!), const SizedBox(height: 16)],
              Text('I am a', style: AppText.caption.copyWith(color: AppColors.ink)),
              const SizedBox(height: 8),
              RoleSelector(selectedRole: _role, onChanged: (role) => setState(() => _role = role)),
              const SizedBox(height: 16),
              AppTextField(label: 'Full name', controller: _nameController, errorText: _errors['fullName']),
              const SizedBox(height: 16),
              AppTextField(
                label: 'Email',
                controller: _emailController,
                keyboardType: TextInputType.emailAddress,
                errorText: _errors['email'],
              ),
              const SizedBox(height: 16),
              AppTextField(
                label: 'Phone',
                controller: _phoneController,
                prefixText: '+961',
                keyboardType: TextInputType.phone,
                errorText: _errors['phone'],
              ),
              const SizedBox(height: 16),
              AppDropdown(
                label: 'Gender',
                value: _gender,
                hint: 'Choose',
                items: const {'male': 'Male', 'female': 'Female'},
                onChanged: (value) => setState(() => _gender = value),
                errorText: _errors['gender'],
              ),
              if (_role == 'student') ...[const SizedBox(height: 16), _buildUniversityField()],
              const SizedBox(height: 16),
              AppTextField(
                label: 'Password',
                controller: _passwordController,
                hint: 'At least 8 characters',
                obscureText: _hidePassword,
                errorText: _errors['password'],
                suffixIcon: IconButton(
                  tooltip: _hidePassword ? 'Show password' : 'Hide password',
                  icon: Icon(_hidePassword ? Icons.visibility_outlined : Icons.visibility_off_outlined),
                  onPressed: () => setState(() => _hidePassword = !_hidePassword),
                ),
              ),
              const SizedBox(height: 12),
              AppCheckbox(
                value: _agreed,
                onChanged: (value) => setState(() => _agreed = value),
                errorText: _errors['terms'],
                label: Text.rich(
                  TextSpan(
                    style: AppText.caption,
                    children: [
                      const TextSpan(text: 'I agree to the '),
                      TextSpan(text: 'Terms of use', style: AppText.caption.copyWith(color: AppColors.ink, fontWeight: FontWeight.w600)),
                      const TextSpan(text: ' and '),
                      TextSpan(text: 'Privacy policy', style: AppText.caption.copyWith(color: AppColors.ink, fontWeight: FontWeight.w600)),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 20),
              PrimaryButton(text: 'Create account', isLoading: _isSending, onPressed: _handleSubmit),
            ],
          ),
        ),
      ),
    );
  }

  // Loading, error and empty states of the university list
  Widget _buildUniversityField() {
    if (_isLoadingUniversities) {
      return Text('Loading universities...', style: AppText.caption);
    }
    if (_universitiesError != null) {
      return Row(
        children: [
          Expanded(child: Text('Could not load universities.', style: AppText.caption.copyWith(color: AppColors.redText))),
          TextButton(onPressed: _loadUniversities, child: const Text('Try again')),
        ],
      );
    }
    if (_universities.isEmpty) {
      return Text('No universities are available yet. You can choose yours later.', style: AppText.caption);
    }
    return AppDropdown(
      label: 'University',
      value: _universityId,
      hint: 'Choose your university',
      items: {for (final item in _universities) item['_id'].toString(): item['name'].toString()},
      onChanged: (value) => setState(() => _universityId = value),
      errorText: _errors['university'],
    );
  }
}
