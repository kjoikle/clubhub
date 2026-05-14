# Backend Testing Guide

This guide explains how to run the backend tests for the ClubHub application.

## Prerequisites

1. Make sure you have Python installed (3.9 or higher)
2. Activate your virtual environment
3. Install the required dependencies

## Setup

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

This will install all the necessary packages including:

- `pytest` - Testing framework
- `pytest-flask` - Flask testing utilities
- `pytest-cov` - Code coverage reporting
- `pytest-mock` - Mocking utilities

### 2. Set Up Environment Variables (Optional for Tests)

The tests use mock Supabase credentials, so you don't need a real `.env` file for testing. However, if you want to set one up:

```bash
cp .env .env
```

## Running Tests

### Run All Tests

```bash
# From the backend directory
pytest
```

### Run Tests with Verbose Output

```bash
pytest -v
```

### Run Tests with Coverage Report

```bash
pytest --cov=app --cov-report=term-missing
```

This will show you which lines of code are covered by tests.

### Run Tests with HTML Coverage Report

```bash
pytest --cov=app --cov-report=html
```

Then open `htmlcov/index.html` in your browser to see a detailed coverage report.

### Run Specific Test Files

```bash
# Run only app tests
pytest tests/test_app.py

# Run only clubs tests
pytest tests/test_clubs.py
```

### Run Specific Test Classes or Functions

```bash
# Run a specific test class
pytest tests/test_app.py::TestApp

# Run a specific test function
pytest tests/test_app.py::TestApp::test_get_message_endpoint
```

### Run Tests and Stop on First Failure

```bash
pytest -x
```

### Run Tests in Parallel (faster)

```bash
# Install pytest-xdist first
pip install pytest-xdist

# Run tests in parallel
pytest -n auto
```

## Understanding Test Output

- **Green dots (.)** - Tests passed
- **Red F** - Tests failed
- **Yellow s** - Tests skipped
- **Coverage %** - Percentage of code covered by tests

## Common Issues

### Import Errors

If you see import errors, make sure you're running pytest from the `backend` directory:

```bash
cd backend
pytest
```

### Supabase Connection Errors

The tests use mocked Supabase connections, so you shouldn't see real connection errors. If you do, check that the `mock_supabase` fixture is being used properly in `conftest.py`.

## Continuous Integration

Tests are automatically run via GitHub Actions when you:

- Create a pull request to `main` or `develop`
- Push to `main` or `develop` branches
- Manually trigger the workflow

You can view test results in the "Actions" tab of your GitHub repository.

## Writing New Tests

1. Create a new test file in the `tests/` directory (must start with `test_`)
2. Import necessary fixtures from `conftest.py`
3. Write test classes (start with `Test`) and test functions (start with `test_`)
4. Use the `client` fixture to make requests to your Flask app
5. Use the `mock_supabase` fixture to mock database calls

Example:

```python
def test_my_endpoint(client, mock_supabase):
    response = client.get('/api/my-endpoint')
    assert response.status_code == 200
```

## Additional Resources

- [Pytest Documentation](https://docs.pytest.org/)
- [Flask Testing Documentation](https://flask.palletsprojects.com/en/2.3.x/testing/)
- [pytest-flask Documentation](https://pytest-flask.readthedocs.io/)

## Testing Coverage

Name                          | Stmts  | Miss | Cover |  Missing
------------------------------|--------|------|-------|------------------------------
app/app.py                    |   17   |  1   | 94%   | 28
app/routes/clubs.py           |  124   |  8   | 94%   | 51, 76, 91, 113, 135, 147, 153, 173
app/routes/events.py          |   10   |  0   |100%   |
app/routes/resources.py       |   94   |  6   | 94%   | 32, 42, 66, 104, 114, 138
app/routes/users.py           |   30   |  2   | 93%   | 24, 42
app/utils/auth_helpers.py     |   25   |  0   |100%   | 
app/utils/supabase_client.py  |   23   |  0   |100%   |
TOTAL                         |   323  |  17  | 95%   |

Last updated: 11/9/25
