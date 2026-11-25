import 'package:flutter/material.dart';

import '../core/api_client.dart';
import '../jobs/job.dart';
import '../jobs/job_repository.dart';

class JobDetailScreen extends StatefulWidget {
  const JobDetailScreen({
    super.key,
    required this.job,
    required this.repository,
    required this.accessToken,
    required this.seekerId,
  });

  final Job job;
  final JobRepository repository;
  final String accessToken;
  final String seekerId;

  @override
  State<JobDetailScreen> createState() => _JobDetailScreenState();
}

class _JobDetailScreenState extends State<JobDetailScreen> {
  final _formKey = GlobalKey<FormState>();
  final _resumeController = TextEditingController();
  final _coverLetterController = TextEditingController();
  late Job _job;
  bool _loading = false;
  bool _applying = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _job = widget.job;
    _loadDetails();
  }

  @override
  void dispose() {
    _resumeController.dispose();
    _coverLetterController.dispose();
    super.dispose();
  }

  Future<void> _loadDetails() async {
    setState(() => _loading = true);
    try {
      final job = await widget.repository.details(widget.job.id, widget.accessToken);
      if (mounted) {
        setState(() => _job = job);
      }
    } on ApiException catch (error) {
      if (mounted) {
        setState(() => _error = error.message);
      }
    } catch (_) {
      if (mounted) {
        setState(() => _error = 'Unable to load job details.');
      }
    } finally {
      if (mounted) {
        setState(() => _loading = false);
      }
    }
  }

  Future<void> _apply() async {
    if (!_formKey.currentState!.validate()) {
      return;
    }
    setState(() {
      _applying = true;
      _error = null;
    });
    try {
      await widget.repository.apply(
        jobId: _job.id,
        seekerId: widget.seekerId,
        resumeUrl: _resumeController.text.trim(),
        coverLetter: _coverLetterController.text.trim(),
        accessToken: widget.accessToken,
      );
      if (!mounted) {
        return;
      }
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(const SnackBar(content: Text('Application submitted')));
      Navigator.of(context).pop();
    } on ApiException catch (error) {
      if (mounted) {
        setState(() => _error = error.message);
      }
    } catch (_) {
      if (mounted) {
        setState(() => _error = 'Unable to submit application.');
      }
    } finally {
      if (mounted) {
        setState(() => _applying = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final salary =
        _job.salaryMin == null || _job.salaryMax == null
            ? 'Not disclosed'
            : '${_job.salaryMin} - ${_job.salaryMax}';

    return Scaffold(
      appBar: AppBar(title: Text(_job.title)),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              Text(
                _job.companyName,
                style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 4),
              Text('${_job.location} · ${_job.workMode} · $salary'),
              if (_job.skills.isNotEmpty) ...<Widget>[
                const SizedBox(height: 12),
                Text('Skills: ${_job.skills.join(', ')}'),
              ],
              const SizedBox(height: 16),
              Text(_job.description.isEmpty ? 'No description provided.' : _job.description),
              if (_loading) const LinearProgressIndicator(),
              if (_error != null)
                Padding(
                  padding: const EdgeInsets.only(top: 12),
                  child: Text(
                    _error!,
                    style: TextStyle(color: Colors.red.shade700),
                  ),
                ),
              const Divider(height: 32),
              const Text(
                'Apply',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _resumeController,
                decoration: const InputDecoration(
                  labelText: 'Resume URL',
                  border: OutlineInputBorder(),
                ),
                validator: (value) {
                  if (value == null || value.trim().isEmpty) {
                    return 'Resume URL is required';
                  }
                  final uri = Uri.tryParse(value.trim());
                  if (uri == null || !uri.hasScheme) {
                    return 'Enter a valid URL';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _coverLetterController,
                maxLines: 4,
                decoration: const InputDecoration(
                  labelText: 'Cover letter (optional)',
                  border: OutlineInputBorder(),
                ),
              ),
              const SizedBox(height: 16),
              FilledButton(
                onPressed: _applying ? null : _apply,
                child:
                    _applying
                        ? const Text('Submitting...')
                        : const Text('Submit application'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
