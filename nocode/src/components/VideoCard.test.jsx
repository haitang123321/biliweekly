import { fireEvent, render, screen } from '@testing-library/react';
import VideoCard from './VideoCard';

vi.mock('framer-motion', () => ({
  motion: {
    article: ({ children, ...props }) => <article {...props}>{children}</article>,
  },
}));

describe('VideoCard', () => {
  const baseVideo = {
    id: 1,
    title: '测试视频',
    url: 'https://www.bilibili.com/video/BV1xx411c7mD',
    upMaster: '测试 UP',
    views: 12345,
    likes: 456,
    clickCount: 3,
    primaryGroup: '知识',
    secondaryCategory: '科普',
    watched: false,
    favorite: false,
    notInterested: false,
    interestScore: 72,
  };

  it('tracks click before opening the video and shows click count', () => {
    const events = [];
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    render(
      <VideoCard
        video={baseVideo}
        onStatusUpdate={vi.fn()}
        onCategorySelect={vi.fn()}
        onVideoOpen={() => events.push('track')}
      />
    );

    fireEvent.click(screen.getByText('测试视频'));

    expect(events).toEqual(['track']);
    expect(openSpy).toHaveBeenCalledWith(baseVideo.url, '_blank', 'noopener,noreferrer');
    expect(screen.getByText('已点开 3 次')).toBeInTheDocument();

    openSpy.mockRestore();
  });

  it('still opens the video when click tracking throws', () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    render(
      <VideoCard
        video={{ ...baseVideo, id: 2, clickCount: 0 }}
        onStatusUpdate={vi.fn()}
        onCategorySelect={vi.fn()}
        onVideoOpen={() => {
          throw new Error('track failed');
        }}
      />
    );

    fireEvent.click(screen.getByText('测试视频'));

    expect(openSpy).toHaveBeenCalledWith(baseVideo.url, '_blank', 'noopener,noreferrer');

    openSpy.mockRestore();
  });
});
