import { reddit } from '@devvit/web/server';

export const createPost = async () => {
  return await reddit.submitCustomPost({
    title: 'Resonance Grid — Daily Harmony Puzzle',
  });
};
