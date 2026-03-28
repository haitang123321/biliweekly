import {
  buildVideoQueryParams,
  normalizeVideo,
  normalizeWeekOption,
  readFiltersFromSearchParams,
} from './videoMappers';

describe('videoMappers', () => {
  it('normalizes video payloads from the backend contract', () => {
    expect(
      normalizeVideo({
        id: 1,
        title: 'demo',
        views: 12,
        category: '科学科普',
        watched: true,
        notInterested: false,
      })
    ).toEqual(
      expect.objectContaining({
        id: 1,
        title: 'demo',
        views: 12,
        category: '知识',
        watched: true,
        notInterested: false,
      })
    );
  });

  it('builds query params with supported filters only', () => {
    expect(
      buildVideoQueryParams({
        category: '学习',
        weekId: '12',
        watched: true,
        notInterested: false,
        page: 2,
        size: 20,
      })
    ).toEqual({
      category: '学习',
      weekId: 12,
      watched: true,
      notInterested: false,
      page: 2,
      size: 20,
    });
  });

  it('parses search params into stable filter state', () => {
    const params = new URLSearchParams('category=%E5%AD%A6%E4%B9%A0&weekId=3&watched=true&page=1');

    expect(readFiltersFromSearchParams(params)).toEqual({
      category: '学习',
      weekId: '3',
      watched: true,
      notInterested: undefined,
      page: 1,
      size: 10,
    });
  });

  it('normalizes week options', () => {
    expect(normalizeWeekOption({ number: 7, subject: '专题' })).toEqual({
      number: 7,
      name: '第7期',
      subject: '专题',
    });
  });
});
