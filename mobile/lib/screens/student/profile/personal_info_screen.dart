import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../../../core/api/api_client.dart';
import '../../../core/utils/profile_options.dart';
import '../../../core/utils/validators.dart';
import '../../../core/widgets/alert_box.dart';
import '../../../core/widgets/app_dropdown.dart';
import '../../../core/widgets/app_text_field.dart';
import '../../../core/widgets/primary_button.dart';
import '../../../providers/profile_provider.dart';
import '../../../services/profile_service.dart';

// Personal info: name, phone, gender, university, major, year (PUT /users/me)
class PersonalInfoScreen extends StatefulWidget {
  const PersonalInfoScreen({super.key});

  @override
  State<PersonalInfoScreen> createState() => _PersonalInfoScreenState();
}

class _PersonalInfoScreenState extends State<PersonalInfoScreen> {
  final ProfileService _service = ProfileService();
  late final TextEditingController _nameController;
  late final TextEditingController _phoneController;
  late final TextEditingController _majorController;
  String? _gender;
  String? _universityId;
  String? _year;
  Map<String, String> _errors = {};
  String? _errorMessage;
  bool _isSaving = false;

  @override
  void initState() {
    super.initState();
    final profile = context.read<ProfileProvider>().profile;
    _nameController = TextEditingController(text: profile['fullName']?.toString() ?? '');
    _phoneController = TextEditingController(text: profile['phone']?.toString() ?? '');
    _majorController = TextEditingController(text: profile['major']?.toString() ?? '');
    _gender = profile['gender']?.toString();
    _universityId = profile['university']?.toString();
    _year = profile['year']?.toString();
  }

  @override
  void dispose() {
    _nameController.dispose();
    _phoneController.dispose();
    _majorController.dispose();
    super.dispose();
  }

  bool _validate() {
    _errors = {
      'fullName': ?Validators.fullName(_nameController.text),
      'phone': ?Validators.phone(_phoneController.text),
      'gender': ?Validators.required(_gender, 'Choose your gender'),
      'university': ?Validators.required(_universityId, 'Choose your university'),
      'major': ?Validators.required(_majorController.text, 'Enter your major'),
      'year': ?Validators.required(_year, 'Choose your year'),
    };
    return _errors.isEmpty;
  }

  Future<void> _save() async {
    setState(() => _errorMessage = null);
    if (!_validate()) {
      setState(() {});
      return;
    }
    setState(() => _isSaving = true);
    try {
      final profile = await _service.updateProfile({
        'fullName': _nameController.text.trim(),
        'phone': _phoneController.text.trim(),
        'gender': _gender,
        'university': _universityId,
        'major': _majorController.text.trim(),
        'year': int.parse(_year!),
      });
      if (!mounted) return;
      context.read<ProfileProvider>().setProfile(profile);
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Personal info saved.')));
      context.pop();
      return;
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
    final universities = context.read<ProfileProvider>().universities;
    return Scaffold(
      appBar: AppBar(title: const Text('Personal info')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          if (_errorMessage != null) ...[AlertBox(message: _errorMessage!), const SizedBox(height: 16)],
          AppTextField(label: 'Full name', controller: _nameController, errorText: _errors['fullName']),
          const SizedBox(height: 16),
          AppTextField(
            label: 'Phone',
            controller: _phoneController,
            prefixText: '+961',
            keyboardType: TextInputType.phone,
            errorText: _errors['phone'],
          ),
          const SizedBox(height: 16),
          AppDropdown(label: 'Gender', value: _gender, items: ProfileOptions.genders, errorText: _errors['gender'], onChanged: (value) => setState(() => _gender = value)),
          const SizedBox(height: 16),
          AppDropdown(
            label: 'University',
            value: _universityId,
            items: {for (final campus in universities) campus['_id'].toString(): campus['name'].toString()},
            errorText: _errors['university'],
            onChanged: (value) => setState(() => _universityId = value),
          ),
          const SizedBox(height: 16),
          AppTextField(label: 'Major', controller: _majorController, errorText: _errors['major']),
          const SizedBox(height: 16),
          AppDropdown(label: 'Year', value: _year, items: ProfileOptions.years, errorText: _errors['year'], onChanged: (value) => setState(() => _year = value)),
          const SizedBox(height: 24),
          PrimaryButton(text: 'Save', isLoading: _isSaving, onPressed: _save),
        ],
      ),
    );
  }
}
