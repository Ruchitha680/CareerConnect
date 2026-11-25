class Job {
  const Job({
    required this.id,
    required this.title,
    required this.companyName,
    required this.location,
    required this.workMode,
    required this.description,
    required this.skills,
    this.salaryMin,
    this.salaryMax,
  });

  final String id;
  final String title;
  final String companyName;
  final String location;
  final String workMode;
  final String description;
  final List<String> skills;
  final int? salaryMin;
  final int? salaryMax;

  factory Job.fromJson(Map<String, dynamic> json) {
    final rawSkills = json['skills'];
    return Job(
      id: json['id'] as String? ?? '',
      title: json['title'] as String? ?? '',
      companyName: json['companyName'] as String? ?? '',
      location: json['location'] as String? ?? '',
      workMode: json['workMode'] as String? ?? '',
      description: json['description'] as String? ?? '',
      skills:
          rawSkills is List<dynamic>
              ? rawSkills.whereType<String>().toList()
              : <String>[],
      salaryMin: (json['salaryMin'] as num?)?.toInt(),
      salaryMax: (json['salaryMax'] as num?)?.toInt(),
    );
  }
}

class JobFilters {
  const JobFilters({this.query = '', this.workMode = ''});

  final String query;
  final String workMode;
}

class JobPage {
  const JobPage({required this.jobs, required this.totalElements});

  final List<Job> jobs;
  final int totalElements;

  factory JobPage.fromJson(Map<String, dynamic> json) {
    final content = json['content'];
    final jobs =
        content is List<dynamic>
            ? content
                .whereType<Map<String, dynamic>>()
                .map(Job.fromJson)
                .toList()
            : <Job>[];
    return JobPage(
      jobs: jobs,
      totalElements:
          (json['totalElements'] as num?)?.toInt() ?? jobs.length,
    );
  }
}

class Application {
  const Application({
    required this.id,
    required this.jobId,
    required this.status,
    required this.appliedAt,
  });

  final String id;
  final String jobId;
  final String status;
  final String appliedAt;

  factory Application.fromJson(Map<String, dynamic> json) {
    return Application(
      id: json['id'] as String? ?? '',
      jobId: json['jobId'] as String? ?? '',
      status: json['status'] as String? ?? '',
      appliedAt: json['appliedAt'] as String? ?? '',
    );
  }
}

String jobSearchPath(JobFilters filters) {
  final parameters = <String, String>{};
  final query = filters.query.trim();
  if (query.isNotEmpty) {
    parameters['query'] = query;
  }
  if (filters.workMode.isNotEmpty) {
    parameters['workMode'] = filters.workMode;
  }
  final encoded = Uri(queryParameters: parameters).query;
  return encoded.isEmpty ? '/api/jobs' : '/api/jobs?$encoded';
}
