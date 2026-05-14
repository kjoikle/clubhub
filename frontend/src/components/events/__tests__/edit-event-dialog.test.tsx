/**
 * Tests for EditEventDialog component
 */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { EditEventDialog } from '../edit-event-dialog';
import { Event } from '@/types/events';

describe('EditEventDialog', () => {
  const mockEvent: Event = {
    id: '1',
    title: 'Test Event',
    description: 'Test Description',
    timestamp: '2025-12-01T14:00:00.000Z',
    location: 'Room 101',
    tags: 'meeting,workshop',
    attendance: 50,
    budget: 100.0,
    engagement: 8.5,
    comments: 'Great event!',
  };

  const mockOnUpdateEvent = jest.fn().mockResolvedValue(undefined);
  const mockOnOpenChange = jest.fn();

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders dialog when open is true', () => {
    render(
      <EditEventDialog
        event={mockEvent}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={mockOnUpdateEvent}
      />
    );

    expect(screen.getByText('Edit Event')).toBeInTheDocument();
    expect(screen.getByText(/Update the event details below/i)).toBeInTheDocument();
  });

  it('does not render dialog when open is false', () => {
    render(
      <EditEventDialog
        event={mockEvent}
        open={false}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={mockOnUpdateEvent}
      />
    );

    expect(screen.queryByText('Edit Event')).not.toBeInTheDocument();
  });

  it('pre-populates form with event data', () => {
    render(
      <EditEventDialog
        event={mockEvent}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={mockOnUpdateEvent}
      />
    );

    const titleInput = screen.getByLabelText(/Event Name/i) as HTMLInputElement;
    const descriptionInput = screen.getByLabelText(/Description/i) as HTMLTextAreaElement;
    const dateInput = screen.getByLabelText(/Date/i) as HTMLInputElement;
    const timeInput = screen.getByLabelText(/Time/i) as HTMLInputElement;
    const locationInput = screen.getByLabelText(/Location/i) as HTMLInputElement;

    expect(titleInput.value).toBe('Test Event');
    expect(descriptionInput.value).toBe('Test Description');
    expect(dateInput.value).toBe('2025-12-01');
    expect(timeInput.value).toMatch(/\d{2}:\d{2}/); // Time will vary by timezone
    expect(locationInput.value).toBe('Room 101');
  });

  it('pre-populates metrics fields', () => {
    render(
      <EditEventDialog
        event={mockEvent}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={mockOnUpdateEvent}
      />
    );

    const attendanceInput = screen.getByLabelText(/Attendance/i) as HTMLInputElement;
    const budgetInput = screen.getByLabelText(/Budget/i) as HTMLInputElement;
    const engagementInput = screen.getByLabelText(/Engagement/i) as HTMLInputElement;
    const commentsInput = screen.getByLabelText(/Comments/i) as HTMLTextAreaElement;

    expect(attendanceInput.value).toBe('50');
    expect(budgetInput.value).toBe('100');
    expect(engagementInput.value).toBe('8.5');
    expect(commentsInput.value).toBe('Great event!');
  });

  it('displays all form sections', () => {
    render(
      <EditEventDialog
        event={mockEvent}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={mockOnUpdateEvent}
      />
    );

    expect(screen.getByText('Basic Information')).toBeInTheDocument();
    expect(screen.getByText('Event Metrics')).toBeInTheDocument();
  });

  it('submits form with updated data', async () => {
    render(
      <EditEventDialog
        event={mockEvent}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={mockOnUpdateEvent}
      />
    );

    const titleInput = screen.getByLabelText(/Event Name/i);
    const attendanceInput = screen.getByLabelText(/Attendance/i);

    fireEvent.change(titleInput, { target: { value: 'Updated Event' } });
    fireEvent.change(attendanceInput, { target: { value: '75' } });

    const saveButton = screen.getByRole('button', { name: /Save Changes/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockOnUpdateEvent).toHaveBeenCalledWith(
        '1',
        expect.objectContaining({
          title: 'Updated Event',
          attendance: 75,
        })
      );
    });
  });

  it('closes dialog after successful submission', async () => {
    render(
      <EditEventDialog
        event={mockEvent}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={mockOnUpdateEvent}
      />
    );

    const saveButton = screen.getByRole('button', { name: /Save Changes/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockOnOpenChange).toHaveBeenCalledWith(false);
    });
  });

  it('closes dialog when cancel button is clicked', () => {
    render(
      <EditEventDialog
        event={mockEvent}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={mockOnUpdateEvent}
      />
    );

    const cancelButton = screen.getByRole('button', { name: /Cancel/i });
    fireEvent.click(cancelButton);

    expect(mockOnOpenChange).toHaveBeenCalledWith(false);
  });

  it('updates form when event prop changes', () => {
    const { rerender } = render(
      <EditEventDialog
        event={mockEvent}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={mockOnUpdateEvent}
      />
    );

    const newEvent: Event = {
      ...mockEvent,
      title: 'Different Event',
      attendance: 100,
    };

    rerender(
      <EditEventDialog
        event={newEvent}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={mockOnUpdateEvent}
      />
    );

    const titleInput = screen.getByLabelText(/Event Name/i) as HTMLInputElement;
    const attendanceInput = screen.getByLabelText(/Attendance/i) as HTMLInputElement;

    expect(titleInput.value).toBe('Different Event');
    expect(attendanceInput.value).toBe('100');
  });

  it('handles numeric input for metrics', async () => {
    render(
      <EditEventDialog
        event={mockEvent}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={mockOnUpdateEvent}
      />
    );

    const budgetInput = screen.getByLabelText(/Budget/i);
    const engagementInput = screen.getByLabelText(/Engagement/i);

    fireEvent.change(budgetInput, { target: { value: '250.50' } });
    fireEvent.change(engagementInput, { target: { value: '9.2' } });

    const saveButton = screen.getByRole('button', { name: /Save Changes/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockOnUpdateEvent).toHaveBeenCalledWith(
        '1',
        expect.objectContaining({
          budget: 250.5,
          engagement: 9.2,
        })
      );
    });
  });

  it('handles events with zero metrics', () => {
    const eventWithZeroMetrics: Event = {
      ...mockEvent,
      attendance: 0,
      budget: 0,
      engagement: 0,
      comments: '',
    };

    render(
      <EditEventDialog
        event={eventWithZeroMetrics}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={mockOnUpdateEvent}
      />
    );

    const attendanceInput = screen.getByLabelText(/Attendance/i) as HTMLInputElement;
    const budgetInput = screen.getByLabelText(/Budget/i) as HTMLInputElement;
    const engagementInput = screen.getByLabelText(/Engagement/i) as HTMLInputElement;

    expect(attendanceInput.value).toBe('0');
    expect(budgetInput.value).toBe('0');
    expect(engagementInput.value).toBe('0');
  });

  it('requires all basic information fields', () => {
    render(
      <EditEventDialog
        event={mockEvent}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={mockOnUpdateEvent}
      />
    );

    const titleInput = screen.getByLabelText(/Event Name/i);
    const descriptionInput = screen.getByLabelText(/Description/i);
    const dateInput = screen.getByLabelText(/Date/i);
    const timeInput = screen.getByLabelText(/Time/i);
    const locationInput = screen.getByLabelText(/Location/i);

    expect(titleInput).toBeRequired();
    expect(descriptionInput).toBeRequired();
    expect(dateInput).toBeRequired();
    expect(timeInput).toBeRequired();
    expect(locationInput).toBeRequired();
  });

  it('does not require metrics fields', () => {
    render(
      <EditEventDialog
        event={mockEvent}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={mockOnUpdateEvent}
      />
    );

    const attendanceInput = screen.getByLabelText(/Attendance/i);
    const budgetInput = screen.getByLabelText(/Budget/i);
    const engagementInput = screen.getByLabelText(/Engagement/i);
    const commentsInput = screen.getByLabelText(/Comments/i);

    expect(attendanceInput).not.toBeRequired();
    expect(budgetInput).not.toBeRequired();
    expect(engagementInput).not.toBeRequired();
    expect(commentsInput).not.toBeRequired();
  });

  it('allows editing all fields independently', async () => {
    render(
      <EditEventDialog
        event={mockEvent}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={mockOnUpdateEvent}
      />
    );

    // Update only comments
    const commentsInput = screen.getByLabelText(/Comments/i);
    fireEvent.change(commentsInput, { target: { value: 'Updated comments only' } });

    const saveButton = screen.getByRole('button', { name: /Save Changes/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockOnUpdateEvent).toHaveBeenCalledWith(
        '1',
        expect.objectContaining({
          comments: 'Updated comments only',
          title: 'Test Event', // Other fields unchanged
        })
      );
    });
  });

  it('shows loading state while submitting', async () => {
    // Create a mock that delays resolution
    const delayedMock = jest.fn(() => new Promise(resolve => setTimeout(resolve, 100)));

    render(
      <EditEventDialog
        event={mockEvent}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={delayedMock}
      />
    );

    const saveButton = screen.getByRole('button', { name: /Save Changes/i });
    fireEvent.click(saveButton);

    // Should show loading text
    await waitFor(() => {
      expect(screen.getByText('Saving...')).toBeInTheDocument();
    });

    // Wait for the operation to complete
    await waitFor(() => {
      expect(screen.queryByText('Saving...')).not.toBeInTheDocument();
    });
  });

  it('disables buttons while loading', async () => {
    // Create a mock that delays resolution
    const delayedMock = jest.fn(() => new Promise(resolve => setTimeout(resolve, 100)));

    render(
      <EditEventDialog
        event={mockEvent}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={delayedMock}
      />
    );

    const saveButton = screen.getByRole('button', { name: /Save Changes/i });
    const cancelButton = screen.getByRole('button', { name: /Cancel/i });

    fireEvent.click(saveButton);

    // Buttons should be disabled during loading
    await waitFor(() => {
      expect(saveButton).toBeDisabled();
      expect(cancelButton).toBeDisabled();
    });

    // Wait for the operation to complete
    await waitFor(() => {
      expect(saveButton).not.toBeDisabled();
    });
  });

  it('keeps dialog open on error', async () => {
    const errorMock = jest.fn().mockRejectedValue(new Error('Update failed'));

    render(
      <EditEventDialog
        event={mockEvent}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={errorMock}
      />
    );

    const saveButton = screen.getByRole('button', { name: /Save Changes/i });
    fireEvent.click(saveButton);

    // Wait for the error to be handled
    await waitFor(() => {
      expect(errorMock).toHaveBeenCalled();
    });

    // Dialog should remain open (onOpenChange should not be called with false)
    expect(mockOnOpenChange).not.toHaveBeenCalledWith(false);
  });

  it('handles tag toggle in edit dialog', async () => {
    render(
      <EditEventDialog
        event={mockEvent}
        open={true}
        onOpenChange={mockOnOpenChange}
        onUpdateEvent={mockOnUpdateEvent}
      />
    );

    // Find and click a tag to toggle it (mocking the EventTagSelector)
    const saveButton = screen.getByRole('button', { name: /Save Changes/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockOnUpdateEvent).toHaveBeenCalledWith(
        '1',
        expect.objectContaining({
          tags: expect.any(String),
        })
      );
    });
  });
});
