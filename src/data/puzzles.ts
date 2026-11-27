export type PuzzleDifficulty = 'easy' | 'medium' | 'hard';

export interface Puzzle {
  id: string;
  title: string;
  theme: string;
  difficulty: PuzzleDifficulty;
  fen: string;
  solution: string;
  hint: string;
  explanation: string;
}

export const PUZZLES: Puzzle[] = [
  {
    id: 'back-rank-rook',
    title: 'The back rank is open',
    theme: 'Back-rank mate',
    difficulty: 'easy',
    fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',
    solution: 'Ra8#',
    hint: 'The black king is trapped behind its own pawns.',
    explanation:
      'Ra8 delivers check along the eighth rank. The king has no escape because its own pawns block f7, g7 and h7.',
  },
  {
    id: 'back-rank-rook-e',
    title: 'Roll the rook over',
    theme: 'Back-rank mate',
    difficulty: 'easy',
    fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
    solution: 'Re8#',
    hint: 'Your rook has a straight path to the eighth rank.',
    explanation:
      'Re8# sweeps the back rank. The king cannot leave the corner because its pawns seal the seventh rank.',
  },
  {
    id: 'queen-f8-mate',
    title: 'Queen to the corner',
    theme: 'Queen mate',
    difficulty: 'easy',
    fen: '7k/6pp/8/8/8/8/5Q2/6K1 w - - 0 1',
    solution: 'Qf8#',
    hint: 'Bring the queen to the eighth rank, defended by nothing but distance.',
    explanation:
      'Qf8# cuts off g8 and h8 at once. The black king is boxed in by its own pawns on g7 and h7.',
  },
  {
    id: 'queen-f8-kingdom',
    title: 'King and queen finish',
    theme: 'Queen mate',
    difficulty: 'easy',
    fen: '7k/8/6K1/8/8/8/8/5Q2 w - - 0 1',
    solution: 'Qf8#',
    hint: 'Your king already covers the escape squares around the enemy king.',
    explanation:
      'Qf8# works because the white king on g6 controls g7 and h7. The queen covers the eighth rank.',
  },
  {
    id: 'queen-g7-mate',
    title: 'Close the box',
    theme: 'Queen mate',
    difficulty: 'easy',
    fen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',
    solution: 'Qg7#',
    hint: 'Step the queen next to the king, where your own king defends it.',
    explanation:
      'Qg7# is protected by the white king on g6. Black cannot capture the queen and has no legal square.',
  },
  {
    id: 'scholars-mate',
    title: "Scholar's finish",
    theme: 'Opening trap',
    difficulty: 'medium',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    solution: 'Qxf7#',
    hint: 'The bishop on c4 supports an invasion next to the enemy king.',
    explanation:
      "Qxf7# is the classic Scholar's Mate: the bishop defends the queen, and the black king has nowhere to run.",
  },
  {
    id: 'royal-fork',
    title: 'A royal fork',
    theme: 'Knight fork',
    difficulty: 'medium',
    fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1',
    solution: 'Nc7+',
    hint: 'Find the square your knight can reach that touches both the king and the rook.',
    explanation:
      'Nc7+ attacks the king on e8 and the rook on a8 at the same time. After the king moves, the knight takes the rook and White is winning.',
  },
];

export function puzzleSideToMove(puzzle: Puzzle): 'w' | 'b' {
  return (puzzle.fen.split(' ')[1] as 'w' | 'b') ?? 'w';
}
