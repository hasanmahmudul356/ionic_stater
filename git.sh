#!/bin/bash

DATE=$(date +"%Y-%m-%d_%H-%M-%S")

echo "What do you want to do?"
echo "1) Pull (git pull origin main)"
echo "2) Push (git add + commit + push)"
echo "3) Merge (merge another branch into main)"

read -r -p "Enter option (1 / 2 / 3): " OPTION

if [[ "$OPTION" == "1" ]]; then
    echo "Pulling from origin/main..."
    git pull origin main
    echo "Pull completed ✅"

elif [[ "$OPTION" == "2" ]]; then
    echo "Pushing changes to origin/main..."
    git add .
    git commit -m "Backup on $DATE By Zakir"
    git push origin main
    echo "Successfully backed up to GitHub on $DATE ✅"

elif [[ "$OPTION" == "3" ]]; then
    read -r -p "Enter branch name to merge into main: " BRANCH

    echo "Switching to main branch..."
    git checkout main || exit 1

    echo "Merging branch '$BRANCH' into main..."
    git merge "$BRANCH"

    echo "Merge completed ✅"

else
    echo "Invalid option! Please choose 1, 2, or 3 ❌"
fi
