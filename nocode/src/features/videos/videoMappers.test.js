import {
  ALL_CATEGORY_SENTINELS,
  buildVideoQueryParams,
  normalizeCategoryFilter,
  normalizeVideo,
  normalizeWeekOption,
  readFiltersFromSearchParams,
  writeFiltersToSearchParams,
} from './videoMappers';

describe('videoMappers', () => {
  it('normalizes video payloads from the backend contract', () => {
    expect(
      normalizeVideo({
        id: 1,
        title: 'demo',
        views: 12,
        category: '影视',
        primaryGroup: '影视',
        secondaryCategory: '影视解说',
        interestScore: 88,
        watched: true,
        notInterested: false,
      })
    ).toEqual(
      expect.objectContaining({
        id: 1,
        title: 'demo',
        views: 12,
        category: '影视',
        primaryGroup: '影视',
        secondaryCategory: '影视解说',
        interestScore: 88,
        watched: true,
        notInterested: false,
      })
    );
  });

  it('builds query params with supported filters only', () => {
    expect(
      buildVideoQueryParams({
        category: '学习',
        q: 'AI',
        weekId: '12',
        watched: true,
        notInterested: false,
        interestState: 'INTERESTED',
        page: 2,
        size: 20,
      })
    ).toEqual({
      category: '学习',
      q: 'AI',
      weekId: 12,
      watched: true,
      notInterested: false,
      interestState: 'INTERESTED',
      page: 2,
      size: 20,
    });
  });

  it('drops category sentinels from query params', () => {
    expect(buildVideoQueryParams({ category: '全部分区', page: 0, size: 50 })).toEqual({
      page: 0,
      size: 50,
    });
  });

  it('parses search params into stable filter state', () => {
    const params = new URLSearchParams('q=AI&category=%E5%AD%A6%E4%B9%A0&weekId=3&watched=true&page=1');

    expect(readFiltersFromSearchParams(params)).toEqual({
      q: 'AI',
      category: '学习',
      weekId: '3',
      watched: true,
      notInterested: undefined,
      interestState: '',
      searchMode: 'sql_like',
      page: 1,
      size: 50,
    });
  });

  it('normalizes category sentinels from search params into empty state', () => {
    const params = new URLSearchParams('category=%E5%85%A8%E9%83%A8%E5%88%86%E5%8C%BA');

    expect(readFiltersFromSearchParams(params).category).toBe('');
    expect(normalizeCategoryFilter(ALL_CATEGORY_SENTINELS[1])).toBe('');
  });

  it('normalizes week options', () => {
    expect(normalizeWeekOption({ number: 7, subject: '专题' })).toEqual({
      number: 7,
      name: '第7期',
      subject: '专题',
    });
  });

  it('writes filter state to search params while preserving unrelated params', () => {
    const params = writeFiltersToSearchParams('source=home&page=1', {
      q: 'AI',
      category: '影视',
      weekId: '8',
      watched: false,
      notInterested: true,
      interestState: 'NOT_INTERESTED',
      page: 3,
      size: 25,
    });

    expect(Object.fromEntries(params)).toEqual({
      source: 'home',
      page: '3',
      q: 'AI',
      category: '影视',
      weekId: '8',
      watched: 'false',
      notInterested: 'true',
      interestState: 'NOT_INTERESTED',
      size: '25',
    });
  });

  it('removes empty filter values from search params', () => {
    const params = writeFiltersToSearchParams(
      'q=AI&category=%E5%BD%B1%E8%A7%86&weekId=8&watched=false&notInterested=true&interestState=NOT_INTERESTED&page=3&size=25&source=home',
      {
        q: '',
        category: '',
        weekId: '',
        watched: undefined,
        notInterested: null,
        interestState: '',
        page: 0,
        size: 50,
      }
    );

    expect(Object.fromEntries(params)).toEqual({
      source: 'home',
      page: '0',
      size: '50',
    });
  });

  it('does not write category sentinels back into search params', () => {
    const params = writeFiltersToSearchParams('source=home', {
      category: '全部分区',
      page: 0,
      size: 50,
    });

    expect(Object.fromEntries(params)).toEqual({
      source: 'home',
      page: '0',
      size: '50',
    });
  });
});
