import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

import 'package:careerconnect_demo/core/api_client.dart';
import 'package:careerconnect_demo/jobs/job.dart';
import 'package:careerconnect_demo/jobs/job_repository.dart';

Map<String, dynamic> jobJson([String id = 'job-1']) => <String, dynamic>{
  'id': id,
  'title': 'Backend Engineer',
  'companyName': 'Acme',
  'location': 'Remote',
  'workMode': 'REMOTE',
  'description': 'Build APIs.',
  'skills': <String>['Java', 'SQL'],
  'salaryMin': 100000,
  'salaryMax': 140000,
};

JobRepository repositoryFor(MockClient client) {
  return JobRepository(
    api: ApiClient(
      apiBaseUrl: 'http://node.test',
      javaBaseUrl: 'http://java.test',
      client: client,
    ),
  );
}

void main() {
  group('JobRepository', () {
    test('search sends filters and parses a paged response', () async {
      final client = MockClient((request) async {
        expect(request.url.path, '/api/jobs');
        expect(request.url.queryParameters['query'], 'engineer');
        expect(request.url.queryParameters['workMode'], 'REMOTE');
        expect(request.headers['Authorization'], 'Bearer token-1');
        return http.Response(
          jsonEncode(<String, dynamic>{
            'content': <dynamic>[jobJson()],
            'totalElements': 1,
          }),
          200,
        );
      });

      final page = await repositoryFor(
        client,
      ).search(const JobFilters(query: 'engineer', workMode: 'REMOTE'), 'token-1');

      expect(page.jobs, hasLength(1));
      expect(page.jobs.single.title, 'Backend Engineer');
      expect(page.jobs.single.skills, <String>['Java', 'SQL']);
      expect(page.totalElements, 1);
    });

    test('search omits empty filters', () async {
      final client = MockClient((request) async {
        expect(request.url.query, isEmpty);
        return http.Response('{"content":[],"totalElements":0}', 200);
      });

      final page = await repositoryFor(
        client,
      ).search(const JobFilters(), 'token-1');

      expect(page.jobs, isEmpty);
    });

    test('details encodes the job id', () async {
      final client = MockClient((request) async {
        expect(request.url.toString(), contains('job%202'));
        return http.Response(jsonEncode(jobJson('job 2')), 200);
      });

      final job = await repositoryFor(
        client,
      ).details('job 2', 'token-1');

      expect(job.id, 'job 2');
    });

    test('apply posts the application payload', () async {
      final client = MockClient((request) async {
        expect(request.method, 'POST');
        expect(request.url.path, '/api/applications');
        expect(jsonDecode(request.body), <String, String>{
          'jobId': 'job-1',
          'seekerId': 'user-1',
          'resumeUrl': 'https://example.com/resume.pdf',
          'coverLetter': 'I am interested.',
        });
        return http.Response(
          '{"id":"app-1","jobId":"job-1","status":"APPLIED","appliedAt":"2026-01-01"}',
          201,
        );
      });

      final application = await repositoryFor(client).apply(
        jobId: 'job-1',
        seekerId: 'user-1',
        resumeUrl: 'https://example.com/resume.pdf',
        coverLetter: 'I am interested.',
        accessToken: 'token-1',
      );

      expect(application.id, 'app-1');
      expect(application.status, 'APPLIED');
    });
  });
}
