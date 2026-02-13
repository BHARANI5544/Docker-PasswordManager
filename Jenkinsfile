pipeline {
    agent any
    
    stages {
        stage('Source Code') {
            steps {
                echo 'Cloning...'
                git branch: 'main', url: 'https://github.com/BHARANI5544/Docker-PasswordManager.git'
            }
        }
        
        stage('Build') {
            steps {
                echo 'Building Docker images...'
                sh 'docker compose build'
            }
        }
        
        stage('Deploy') {
            steps {
                echo 'Deploying...'
                sh 'docker compose down || true'
                sh 'docker compose up -d'
            }
        }
    }
    
    post {
        success {
            echo 'Deployment successful!'
        }
        failure {
            echo 'Deployment failed!'
        }
    }
}
