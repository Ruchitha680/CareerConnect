import 'package:flutter/material.dart';

import '../auth/auth_repository.dart';
import '../core/api_client.dart';
import '../jobs/job.dart';
import '../jobs/job_repository.dart';
import 'job_detail_screen.dart';

class JobsScreen extends StatefulWidget {
  const JobsScreen({
    super.key,
    required this.repository,
    required this.accessToken,
    required this.user,
    required this.onSignOut,
  });

  final JobRepository repository;
  final String accessToken;
  final AuthUser user;
  final VoidCallback onSignOut;

  @override
  State<JobsScreen> createState() => _JobsScreenState();
}

class _JobsScreenState extends State<JobsScreen> {
  final _searchController = TextEditingController();
  String _workMode = '';
  List<Job> _jobs = <Job>[];
  int _total = 0;
  bool _loading = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final page = await widget.repository.search(
        JobFilters(query: _searchController.text, workMode: _workMode),
        widget.accessToken,
      );
      if (!mounted) {
        return;
      }
      setState(() {
        _jobs = page.jobs;
        _total = page.totalElements;
      });
    } on ApiException catch (error) {
      if (mounted) {
        setState(() => _error = error.message);
      }
    } catch (_) {
      if (mounted) {
        setState(() => _error = 'Unable to load jobs.');
      }
    } finally {
      if (mounted) {
        setState(() => _loading = false);
      }
    }
  }

  Future<void> _openDetails(Job job) async {
    await Navigator.of(context).push<void>(
      MaterialPageRoute<void>(
        builder:
            (_) => JobDetailScreen(
              job: job,
              repository: widget.repository,
              accessToken: widget.accessToken,
              seekerId: widget.user.id,
            ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Jobs'),
        actions: <Widget>[
          IconButton(
            tooltip: 'Sign out',
            onPressed: widget.onSignOut,
            icon: const Icon(Icons.logout),
          ),
        ],
      ),
      body: Column(
        children: <Widget>[
          LayoutBuilder(
            builder: (context, constraints) {
              final narrow = constraints.maxWidth < 600;
              return Padding(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
                child: Wrap(
                  spacing: 12,
                  runSpacing: 12,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: <Widget>[
                    SizedBox(
                      width: narrow ? constraints.maxWidth - 32 : 360,
                      child: TextField(
                        controller: _searchController,
                        decoration: const InputDecoration(
                          labelText: 'Search jobs',
                          border: OutlineInputBorder(),
                        ),
                        onSubmitted: (_) => _load(),
                      ),
                    ),
                    DropdownButton<String>(
                      value: _workMode,
                      onChanged:
                          (value) => setState(() {
                            _workMode = value ?? '';
                          }),
                      items: const <DropdownMenuItem<String>>[
                        DropdownMenuItem<String>(value: '', child: Text('All')),
                        DropdownMenuItem<String>(
                          value: 'REMOTE',
                          child: Text('Remote'),
                        ),
                        DropdownMenuItem<String>(
                          value: 'HYBRID',
                          child: Text('Hybrid'),
                        ),
                        DropdownMenuItem<String>(
                          value: 'ONSITE',
                          child: Text('On-site'),
                        ),
                      ],
                    ),
                    FilledButton(onPressed: _load, child: const Text('Search')),
                  ],
                ),
              );
            },
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Align(
              alignment: Alignment.centerLeft,
              child: Text('$_total job(s) found'),
            ),
          ),
          if (_error != null)
            Padding(
              padding: const EdgeInsets.all(16),
              child: Text(_error!, style: TextStyle(color: Colors.red.shade700)),
            ),
          Expanded(
            child:
                _loading
                    ? const Center(child: CircularProgressIndicator())
                    : _jobs.isEmpty
                    ? const Center(child: Text('No jobs match your filters.'))
                    : ListView.builder(
                      itemCount: _jobs.length,
                      itemBuilder: (context, index) {
                        final job = _jobs[index];
                        return ListTile(
                          title: Text(job.title),
                          subtitle: Text(
                            '${job.companyName} · ${job.location} · ${job.workMode}',
                          ),
                          onTap: () => _openDetails(job),
                        );
                      },
                    ),
          ),
        ],
      ),
    );
  }
}
