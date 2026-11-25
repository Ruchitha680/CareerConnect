import '../core/api_client.dart';
import 'job.dart';

class JobRepository {
  JobRepository({required ApiClient api}) : _api = api;

  final ApiClient _api;

  Future<JobPage> search(JobFilters filters, String accessToken) async {
    final response = await _api.request(
      target: ApiTarget.java,
      method: 'GET',
      path: jobSearchPath(filters),
      accessToken: accessToken,
    );
    return JobPage.fromJson(_api.decodeMap(response));
  }

  Future<Job> details(String jobId, String accessToken) async {
    final response = await _api.request(
      target: ApiTarget.java,
      method: 'GET',
      path: '/api/jobs/${Uri.encodeComponent(jobId)}',
      accessToken: accessToken,
    );
    return Job.fromJson(_api.decodeMap(response));
  }

  Future<Application> apply({
    required String jobId,
    required String seekerId,
    required String resumeUrl,
    required String coverLetter,
    required String accessToken,
  }) async {
    final response = await _api.request(
      target: ApiTarget.java,
      method: 'POST',
      path: '/api/applications',
      accessToken: accessToken,
      body: <String, String>{
        'jobId': jobId,
        'seekerId': seekerId,
        'resumeUrl': resumeUrl,
        'coverLetter': coverLetter,
      },
    );
    return Application.fromJson(_api.decodeMap(response));
  }
}
