# Instructions pour Déployer la Base de Données Supabase

## 📋 Étapes à Suivre

### 1. Accéder à votre Projet Supabase

1. Allez sur [https://supabase.com](https://supabase.com)
2. Connectez-vous à votre compte
3. Ouvrez votre projet (ynnlwldzmgracyumiyef)

### 2. Exécuter le Script SQL

1. Dans le menu latéral, cliquez sur **SQL Editor**
2. Cliquez sur **New Query**
3. Copiez TOUT le contenu du fichier `supabase-schema.sql`
4. Collez-le dans l'éditeur SQL
5. Cliquez sur **Run** (ou appuyez sur Ctrl+Enter)

⚠️ **Important**: Le script peut prendre 10-20 secondes à s'exécuter. Attendez le message de succès.

### 3. Créer votre Premier Utilisateur Admin

1. Dans le menu latéral, cliquez sur **Authentication** → **Users**
2. Cliquez sur **Add user** → **Create new user**
3. Remplissez:
   - Email: `admin@prestigeautoecole.bf` (ou votre email)
   - Password: Choisissez un mot de passe fort
   - Cochez "Auto Confirm User"
4. Cliquez sur **Create user**
5. **Copiez l'UUID de l'utilisateur** (il ressemble à: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`)

### 4. Ajouter l'Utilisateur à la Table Users

1. Retournez dans **SQL Editor**
2. Créez une nouvelle query
3. Collez ce code (remplacez `YOUR_USER_ID` et `YOUR_EMAIL`):

```sql
INSERT INTO public.users (id, email, full_name, role) 
VALUES (
  'YOUR_USER_ID',  -- UUID copié à l'étape 3
  'admin@prestigeautoecole.bf',  -- Votre email
  'Super Admin',  -- Votre nom
  'super_admin'
);
```

4. Cliquez sur **Run**

### 5. Vérifier l'Installation

Retournez dans **SQL Editor** et exécutez:

```sql
-- Vérifier les tables
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';

-- Vérifier votre utilisateur
SELECT * FROM public.users;
```

Vous devriez voir:
- 6 tables: users, students, expenses, exams, payments, activity_logs
- Votre utilisateur avec role = 'super_admin'

## ✅ C'est Terminé !

Votre base de données est maintenant configurée. Vous pouvez:

1. Lancer l'application: `npm run dev`
2. Vous connecter avec l'email/mot de passe créés
3. Commencer à utiliser le système de gestion

## 🔧 Dépannage

**Erreur "relation does not exist"**
→ Le script SQL n'a pas été exécuté correctement. Réessayez l'étape 2.

**Erreur "user not found"**
→ Vérifiez que l'UUID dans l'étape 4 correspond exactement à celui de l'étape 3.

**Erreur de permissions**
→ Vérifiez que RLS est bien activé et que les policies sont créées.

## 📞 Support

Si vous rencontrez des problèmes, vérifiez:
1. Que toutes les tables sont créées
2. Que les RLS policies sont actives
3. Que votre utilisateur existe dans `public.users`
