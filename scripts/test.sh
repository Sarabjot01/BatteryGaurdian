#!/bin/bash
cd client && npm test
cd ../server && npm test
cd ../tests/e2e && cypress run