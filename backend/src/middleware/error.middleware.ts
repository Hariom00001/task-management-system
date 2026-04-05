import { Request, Response, NextFunction } from 'express';

export const globalErrorHandler = (err: any, req: Request, res: Response, next: NextFunction): void => {
  console.error(err);

  // Handle express syntax errors correctly mapping to JSON
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ success: false, error: 'Malformed JSON payload' });
    return;
  }

  // Generic unhandled exceptions
  res.status(500).json({ success: false, error: 'Internal server error' });
};
