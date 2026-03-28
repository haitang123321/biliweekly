import { parseWeeklyImportPayload } from './videoImport';

describe('videoImport', () => {
  it('parses weekly api payload into the app video shape', () => {
    const payload = {
      code: 0,
      message: 'OK',
      data: {
        config: {
          number: 364,
          subject: '神级AI纯爱电影',
          stime: 1772726400,
          etime: 1773331199,
          name: '2026第364期 03.06 - 03.12',
          label: '第364期(0313更新)',
          media_id: 3940385288,
        },
        reminder: '每周五晚18:00更新',
        list: [
          {
            aid: 116191431493664,
            tname: '影视剪辑',
            tnamev2: '影视正片搬运',
            pid_name_v2: '影视',
            pic: 'http://example.com/cover.jpg',
            title: '《鸽羽》',
            pubdate: 1772940593,
            duration: 590,
            owner: {
              name: '孤独的xx',
            },
            stat: {
              view: 2545148,
              like: 363183,
            },
            short_link_v2: 'https://b23.tv/BV1DFNTzPEAk',
            cid: 36541759581,
            bvid: 'BV1DFNTzPEAk',
            rcmd_reason: '这集真神了',
          },
        ],
      },
    };

    expect(parseWeeklyImportPayload(JSON.stringify(payload))).toEqual({
      week: {
        number: 364,
        name: '2026第364期 03.06 - 03.12',
        label: '第364期(0313更新)',
        subject: '神级AI纯爱电影',
        reminder: '每周五晚18:00更新',
        startAt: '2026-03-05T16:00:00.000Z',
        endAt: '2026-03-12T15:59:59.000Z',
        mediaId: 3940385288,
      },
      videos: [
        {
          bvid: 'BV1DFNTzPEAk',
          title: '《鸽羽》',
          thumbnail: 'http://example.com/cover.jpg',
          views: 2545148,
          likes: 363183,
          upMaster: '孤独的xx',
          category: '影视',
          categories: ['影视'],
          weekId: 364,
          weekName: '2026第364期 03.06 - 03.12',
          weekLabel: '第364期(0313更新)',
          weekSubject: '神级AI纯爱电影',
          tags: [],
          comments: [],
          remdReason: '这集真神了',
          url: 'https://b23.tv/BV1DFNTzPEAk',
          duration: 590,
          watched: false,
          notInterested: false,
          note: '',
          publishedAt: '2026-03-08T03:29:53.000Z',
          sourceAid: 116191431493664,
          sourceCid: 36541759581,
        },
      ],
    });
  });

  it('throws on invalid json', () => {
    expect(() => parseWeeklyImportPayload('{')).toThrow('JSON 解析失败，请粘贴完整接口内容');
  });

  it('falls back to 其他 when pid_name_v2 is empty', () => {
    const payload = {
      code: 0,
      data: {
        config: { number: 1 },
        list: [{ bvid: 'BV1xx', pid_name_v2: '', title: 'demo' }],
      },
    };

    expect(parseWeeklyImportPayload(JSON.stringify(payload)).videos[0]).toEqual(
      expect.objectContaining({
        category: '其他',
        categories: ['其他'],
      })
    );
  });
});
