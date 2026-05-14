/**
 * Tests for CreateEventDialog component
 */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { CreateEventDialog } from '../create-event-dialog';

// ✅ Mock EventTagSelector to expose a testable toggle button
jest.mock('../event-tag-selector', () => ({
  EventTagSelector: ({ selectedTags, onTagToggle }: any) => (
    <div>
      <button data-testid="tag-button" onClick={() => onTagToggle('SOCIAL')}>
        Toggle SOCIAL Tag
      </button>
      <div data-testid="selected-tags">{JSON.stringify(selectedTags)}</div>
    </div>
  ),
}));

describe('CreateEventDialog', () => {
  const mockOnCreateEvent = jest.fn();

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders create event button', () => {
    render(<CreateEventDialog onCreateEvent={mockOnCreateEvent} />);

    const createButton = screen.getByRole('button', { name: /Create Event/i });
    expect(createButton).toBeInTheDocument();
  });

  it('opens dialog when create button is clicked', async () => {
    render(<CreateEventDialog onCreateEvent={mockOnCreateEvent} />);

    fireEvent.click(screen.getByRole('button', { name: /Create Event/i }));

    await waitFor(() => {
      expect(screen.getByText('Create New Event')).toBeInTheDocument();
    });
  });

  it('displays all form fields', async () => {
    render(<CreateEventDialog onCreateEvent={mockOnCreateEvent} />);

    fireEvent.click(screen.getByRole('button', { name: /Create Event/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/Event Name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Description/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Date/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Time/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Location/i)).toBeInTheDocument();
    });
  });

  // ✅ NEW TEST: Toggle tags
  it('toggles selected tags using EventTagSelector', async () => {
    render(<CreateEventDialog onCreateEvent={mockOnCreateEvent} />);

    fireEvent.click(screen.getByRole('button', { name: /Create Event/i }));

    await waitFor(() => {
      expect(screen.getByTestId('tag-button')).toBeInTheDocument();
    });

    const tagButton = screen.getByTestId('tag-button');

    // Toggle ON
    fireEvent.click(tagButton);
    expect(screen.getByTestId('selected-tags')).toHaveTextContent('SOCIAL');

    // Toggle OFF
    fireEvent.click(tagButton);
    expect(screen.getByTestId('selected-tags')).not.toHaveTextContent('SOCIAL');
  });

  it('submits form with valid data', async () => {
    render(<CreateEventDialog onCreateEvent={mockOnCreateEvent} />);

    fireEvent.click(screen.getByRole('button', { name: /Create Event/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/Event Name/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Event Name/i), { target: { value: 'Test Event' } });
    fireEvent.change(screen.getByLabelText(/Description/i), { target: { value: 'Test Description' } });
    fireEvent.change(screen.getByLabelText(/Date/i), { target: { value: '2025-12-01' } });
    fireEvent.change(screen.getByLabelText(/Time/i), { target: { value: '14:00' } });
    fireEvent.change(screen.getByLabelText(/Location/i), { target: { value: 'Room 101' } });

    fireEvent.click(screen.getByRole('button', { name: /^Create Event$/i }));

    await waitFor(() => {
      expect(mockOnCreateEvent).toHaveBeenCalledWith(expect.objectContaining({
        title: 'Test Event',
        description: 'Test Description',
        timestamp: expect.any(String),
        location: 'Room 101',
        tags: expect.any(String),
      }));
    });
  });

  it('closes dialog after successful submission', async () => {
    render(<CreateEventDialog onCreateEvent={mockOnCreateEvent} />);

    fireEvent.click(screen.getByRole('button', { name: /Create Event/i }));

    await waitFor(() => {
      expect(screen.getByText('Create New Event')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Event Name/i), { target: { value: 'Test Event' } });
    fireEvent.change(screen.getByLabelText(/Description/i), { target: { value: 'Test Description' } });
    fireEvent.change(screen.getByLabelText(/Date/i), { target: { value: '2025-12-01' } });
    fireEvent.change(screen.getByLabelText(/Time/i), { target: { value: '14:00' } });
    fireEvent.change(screen.getByLabelText(/Location/i), { target: { value: 'Room 101' } });

    fireEvent.click(screen.getByRole('button', { name: /^Create Event$/i }));

    await waitFor(() => {
      expect(screen.queryByText('Create New Event')).not.toBeInTheDocument();
    });
  });

  it('closes dialog when cancel button is clicked', async () => {
    render(<CreateEventDialog onCreateEvent={mockOnCreateEvent} />);

    fireEvent.click(screen.getByRole('button', { name: /Create Event/i }));

    await waitFor(() => {
      expect(screen.getByText('Create New Event')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Cancel/i }));

    await waitFor(() => {
      expect(screen.queryByText('Create New Event')).not.toBeInTheDocument();
    });
  });

  it('resets form after submission', async () => {
    render(<CreateEventDialog onCreateEvent={mockOnCreateEvent} />);

    fireEvent.click(screen.getByRole('button', { name: /Create Event/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/Event Name/i)).toBeInTheDocument();
    });

    const nameInput = screen.getByLabelText(/Event Name/i) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: 'Test Event' } });
    fireEvent.change(screen.getByLabelText(/Description/i), { target: { value: 'Test' } });
    fireEvent.change(screen.getByLabelText(/Date/i), { target: { value: '2025-12-01' } });
    fireEvent.change(screen.getByLabelText(/Time/i), { target: { value: '14:00' } });
    fireEvent.change(screen.getByLabelText(/Location/i), { target: { value: 'Room 101' } });

    fireEvent.click(screen.getByRole('button', { name: /^Create Event$/i }));

    await waitFor(() => {
      expect(mockOnCreateEvent).toHaveBeenCalled();
    });

    fireEvent.click(screen.getByRole('button', { name: /Create Event/i }));

    await waitFor(() => {
      expect((screen.getByLabelText(/Event Name/i) as HTMLInputElement).value).toBe('');
    });
  });

  it('requires all fields to be filled', async () => {
    render(<CreateEventDialog onCreateEvent={mockOnCreateEvent} />);

    fireEvent.click(screen.getByRole('button', { name: /Create Event/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/Event Name/i)).toBeRequired();
      expect(screen.getByLabelText(/Description/i)).toBeRequired();
      expect(screen.getByLabelText(/Date/i)).toBeRequired();
      expect(screen.getByLabelText(/Time/i)).toBeRequired();
      expect(screen.getByLabelText(/Location/i)).toBeRequired();
    });
  });

  it('keeps dialog open and shows loading state on error', async () => {
    const errorMock = jest.fn().mockRejectedValue(new Error('Create failed'));

    render(<CreateEventDialog onCreateEvent={errorMock} />);

    fireEvent.click(screen.getByRole('button', { name: /Create Event/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/Event Name/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Event Name/i), { target: { value: 'Test Event' } });
    fireEvent.change(screen.getByLabelText(/Description/i), { target: { value: 'Test Description' } });
    fireEvent.change(screen.getByLabelText(/Date/i), { target: { value: '2025-12-01' } });
    fireEvent.change(screen.getByLabelText(/Time/i), { target: { value: '14:00' } });
    fireEvent.change(screen.getByLabelText(/Location/i), { target: { value: 'Room 101' } });

    const createButton = screen.getByRole('button', { name: /^Create Event$/i });
    fireEvent.click(createButton);

    // Should show loading state
    await waitFor(() => {
      expect(screen.getByText('Creating...')).toBeInTheDocument();
    });

    // Wait for error to be handled
    await waitFor(() => {
      expect(errorMock).toHaveBeenCalled();
    });

    // Dialog should remain open
    expect(screen.getByText('Create New Event')).toBeInTheDocument();
  });
});